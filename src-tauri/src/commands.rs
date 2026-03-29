use crate::ssh::{start_tunnel, stop_tunnel, get_tunnel_port, AuthMethod};
use serde::{Deserialize, Serialize};
use tauri::command;

#[derive(Debug, Deserialize)]
pub struct ConnectPayload {
    pub id: String,
    pub host: String,
    pub port: u16,
    pub username: String,
    pub auth: AuthMethod,
}

#[derive(Debug, Serialize)]
pub struct ConnectResult {
    pub local_port: u16,
}

#[command]
pub async fn connect_server(payload: ConnectPayload) -> Result<ConnectResult, String> {
    let port = start_tunnel(
        payload.id,
        payload.host,
        payload.port,
        payload.username,
        payload.auth,
    )
    .await
    .map_err(|e| e.to_string())?;

    Ok(ConnectResult { local_port: port })
}

#[command]
pub async fn disconnect_server(id: String) -> Result<(), String> {
    stop_tunnel(&id).await.map_err(|e| e.to_string())
}

#[command]
pub async fn get_connection_status(id: String) -> Option<u16> {
    get_tunnel_port(&id).await
}

#[command]
pub async fn send_notification(app: tauri::AppHandle, title: String, body: String) -> Result<(), String> {
    use tauri_plugin_notification::NotificationExt;
    
    app.notification()
        .builder()
        .title(title)
        .body(body)
        .show()
        .map_err(|e| e.to_string())
}
