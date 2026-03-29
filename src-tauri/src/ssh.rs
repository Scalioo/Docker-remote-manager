use anyhow::{anyhow, Result};
use async_trait::async_trait;
use russh::client;
use russh_keys::key::PublicKey;
use std::collections::HashMap;
use std::sync::Arc;
use tokio::net::TcpListener;
use tokio::sync::{Mutex, oneshot};
use tokio::io::copy_bidirectional;
use log::{info, error};

pub struct SshClient;

#[async_trait]
impl client::Handler for SshClient {
    type Error = russh::Error;

    async fn check_server_key(
        &mut self,
        _server_public_key: &PublicKey,
    ) -> Result<bool, Self::Error> {
        // Accept all host keys for simplicity; production should verify
        Ok(true)
    }
}

pub struct TunnelHandle {
    pub local_port: u16,
    pub shutdown_tx: oneshot::Sender<()>,
}

type TunnelMap = Arc<Mutex<HashMap<String, TunnelHandle>>>;

lazy_static::lazy_static! {
    static ref TUNNELS: TunnelMap = Arc::new(Mutex::new(HashMap::new()));
}

pub async fn start_tunnel(
    id: String,
    host: String,
    port: u16,
    username: String,
    auth: AuthMethod,
) -> Result<u16> {
    let mut map = TUNNELS.lock().await;
    if map.contains_key(&id) {
        return Err(anyhow!("Tunnel already exists for id: {}", id));
    }

    let config = Arc::new(client::Config::default());
    let addr = format!("{}:{}", host, port);
    let mut session = client::connect(config, addr.as_str(), SshClient).await?;

    let authenticated = match auth {
        AuthMethod::Password(pass) => {
            session.authenticate_password(username.clone(), pass).await?
        }
        AuthMethod::PrivateKey(key_path) => {
            let key_pair = russh_keys::load_secret_key(&key_path, None)?;
            session
                .authenticate_publickey(username.clone(), Arc::new(key_pair))
                .await?
        }
    };

    if !authenticated {
        return Err(anyhow!("SSH authentication failed"));
    }

    // Find a free local port
    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let local_port = listener.local_addr()?.port();

    let (shutdown_tx, mut shutdown_rx) = oneshot::channel::<()>();

    let session_shared = Arc::new(Mutex::new(session));
    let session_clone = session_shared.clone();
    let id_clone = id.clone();

    info!("Listening for local connections on 127.0.0.1:{}", local_port);

    tokio::spawn(async move {
        loop {
            tokio::select! {
                _ = &mut shutdown_rx => {
                    info!("Shutting down tunnel for ID: {}", id_clone);
                    break;
                }
                Ok((mut local_stream, addr)) = listener.accept() => {
                    info!("Accepted local connection from {}", addr);
                    let sess_ptr = session_clone.clone();
                    tokio::spawn(async move {
                        let res = {
                            let sess = sess_ptr.lock().await;
                            sess.channel_open_direct_streamlocal("/var/run/docker.sock").await
                        };

                        match res {
                            Ok(channel) => {
                                info!("Opened SSH streamlocal channel to /var/run/docker.sock");
                                let mut channel_stream = channel.into_stream();
                                if let Err(e) = copy_bidirectional(&mut local_stream, &mut channel_stream).await {
                                    error!("Error in tunnel data transfer: {}", e);
                                }
                            }
                            Err(e) => {
                                error!("Failed to open SSH streamlocal channel: {}", e);
                            }
                        }
                    });
                }
            }
        }
    });

    map.insert(
        id,
        TunnelHandle {
            local_port,
            shutdown_tx,
        },
    );

    Ok(local_port)
}

pub async fn stop_tunnel(id: &str) -> Result<()> {
    let mut map = TUNNELS.lock().await;
    if let Some(handle) = map.remove(id) {
        let _ = handle.shutdown_tx.send(());
        Ok(())
    } else {
        Err(anyhow!("No tunnel found for id: {}", id))
    }
}

pub async fn get_tunnel_port(id: &str) -> Option<u16> {
    let map = TUNNELS.lock().await;
    map.get(id).map(|h| h.local_port)
}

#[derive(Debug, serde::Deserialize)]
#[serde(tag = "type", content = "value")]
pub enum AuthMethod {
    Password(String),
    PrivateKey(String),
}
