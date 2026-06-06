import { useEffect, useState } from "react";
import api from "../services/api";
import {
  saveSelectedEvent
} from "../services/session";

function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadEvents() {
      try {
        const response = await api.get("/events/my-events");

        if (mounted) {
          setEvents(response.data);
        }
      } catch (error) {
        console.error(error);
        alert("Failed to load events");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadEvents();

    return () => {
      mounted = false;
    };
  }, []);

  const selectEvent = (event) => {
    saveSelectedEvent(event);
    alert(`${event.name} selected for upload`);
  };

  if (loading) {
    return <p>Loading events...</p>;
  }

  return (
    <div>
      <h1 className="page-title">My Events</h1>
      <p className="page-subtitle">Select an assigned event for upload</p>

      <div className="events-grid">
        {events.map((event) => (
          <div className="glass-card event-card" key={event.id}>
            <div className="event-top">
              <div>
                <h2>{event.name}</h2>
                <p>{event.eventDate || "No date"}</p>
              </div>

              <div
                className={
                  event.status === "ACTIVE"
                    ? "status-active"
                    : "status-completed"
                }
              >
                {event.status}
              </div>
            </div>

            <div className="event-stats">
              <div>
                <span>Photos</span>
                <strong>
                  {event.uploadedPhotoCount} / {event.maxPhotoUploads}
                </strong>
              </div>

              <div>
                <span>Devices</span>
                <strong>{event.maxUploaderDevices}</strong>
              </div>
            </div>

            <div className="event-buttons">
              <button className="primary-btn" onClick={() => selectEvent(event)}>
                Select for Upload
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EventsPage;