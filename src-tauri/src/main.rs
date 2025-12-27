// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::{
    collections::HashMap,
    sync::Mutex,
    time::{SystemTime, UNIX_EPOCH},
};
use tauri::{Emitter, State};

type ChannelId = String;

#[derive(Debug, Clone, Serialize, Deserialize)]
struct Message {
    id: u64,
    channel_id: ChannelId,
    author: String,
    content: String,

    timestamp_ms: u128,
}

#[derive(Default)]
struct ChatState {
    messages: HashMap<ChannelId, Vec<Message>>,
    next_id: u64,
}

struct AppState(Mutex<ChatState>);

fn now_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis()
}

#[tauri::command]
fn get_messages(state: State<'_, AppState>, channel_id: String) -> Result<Vec<Message>, String> {
    let guard = state
        .0
        .lock()
        .map_err(|_| "State lock poisoned".to_string())?;
    Ok(guard.messages.get(&channel_id).cloned().unwrap_or_default())
}

#[tauri::command]
fn send_message(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
    channel_id: String,
    author: String,
    content: String,
) -> Result<Message, String> {
    let content = content.trim().to_string();
    if content.is_empty() {
        return Err("Message content cannot be empty".into());
    }
    if content.len() > 2000 {
        return Err("Message is too long (max 2000 characters).".into());
    }

    let mut guard = state
        .0
        .lock()
        .map_err(|_| "State lock poisoned".to_string())?;

    let msg = Message {
        id: guard.next_id,
        channel_id: channel_id.clone(),
        author,
        content,
        timestamp_ms: now_ms(),
    };

    guard.next_id += 1;
    guard
        .messages
        .entry(channel_id)
        .or_default()
        .push(msg.clone());

    app.emit("message:new", &msg).map_err(|e| e.to_string())?;

    Ok(msg)
}

#[tauri::command]
fn clear_messages(state: State<'_, AppState>, channel_id: String) -> Result<(), String> {
    let mut guard = state
        .0
        .lock()
        .map_err(|_| "State lock poisoned".to_string())?;
    guard.messages.remove(&channel_id);
    Ok(())
}

fn main() {
    //test_tauri_lib::run();

    tauri::Builder::default()
        .manage(AppState(Mutex::new(ChatState::default())))
        .invoke_handler(tauri::generate_handler![
            get_messages,
            send_message,
            clear_messages
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri app");
}
