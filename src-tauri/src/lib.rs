use std::fs;
use std::path::PathBuf;
use tauri::menu::{MenuBuilder, MenuItemBuilder};
use tauri::tray::TrayIconBuilder;

fn status_file_path() -> PathBuf {
    let home = if cfg!(windows) {
        std::env::var("USERPROFILE").unwrap_or_else(|_| ".".into())
    } else {
        std::env::var("HOME").unwrap_or_else(|_| ".".into())
    };
    PathBuf::from(home).join(".claude").join("widget-status.json")
}

#[tauri::command]
fn read_status() -> String {
    let path = status_file_path();
    match fs::read_to_string(&path) {
        Ok(content) => content,
        Err(err) => {
            #[cfg(debug_assertions)]
            eprintln!("Failed to read status file {:?}: {err}", path);
            let _ = err;
            r#"{"status":"idle","timestamp":0}"#.to_string()
        }
    }
}

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let quit_item = MenuItemBuilder::with_id("quit", "Quit").build(app)?;
            let menu = MenuBuilder::new(app).items(&[&quit_item]).build()?;

            if let Some(icon) = app.default_window_icon().cloned() {
                TrayIconBuilder::new()
                    .icon(icon)
                    .menu(&menu)
                    .on_menu_event(|app, event| {
                        if event.id() == "quit" {
                            app.exit(0);
                        }
                    })
                    .tooltip("Claude Traffic Light")
                    .build(app)?;
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![read_status])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
