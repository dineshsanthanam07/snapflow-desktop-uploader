export function getSelectedEvent() {
  const data =
    localStorage.getItem(
      "snapflow_selected_event"
    );

  return data
    ? JSON.parse(data)
    : null;
}

export function saveSelectedEvent(
  event
) {
  localStorage.setItem(
    "snapflow_selected_event",
    JSON.stringify(event)
  );
}

export function getFolder() {
  return localStorage.getItem(
    "snapflow_folder"
  );
}

export function saveFolder(
  folder
) {
  localStorage.setItem(
    "snapflow_folder",
    folder
  );
}