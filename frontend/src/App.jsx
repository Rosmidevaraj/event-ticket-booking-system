import { useState } from "react";
import axios from "axios";

function App() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLogin, setIsLogin] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [message, setMessage] = useState("");
  const [events, setEvents] = useState([]);
const [bookings, setBookings] = useState([]);
const [searchName, setSearchName] = useState("");
  // Register User
  const handleRegister = async () => {
    try {
      const response = await axios.post(
        "http://localhost:3000/api/auth/register",
        { name, email, password }
      );

      setMessage(response.data.message);
      setIsLogin(true);

    } catch (error) {
      setMessage(error.response?.data?.message || "Registration failed");
    }
  };

  // Login User
  const handleLogin = async () => {
    try {
      const response = await axios.post(
        "http://localhost:3000/api/auth/login",
        { email, password }
      );

      localStorage.setItem("token", response.data.token);

      setIsLoggedIn(true);
      setMessage("Login successful!");

      getEvents(response.data.token);
getBookings();
    } catch (error) {
      setMessage(error.response?.data?.message || "Login failed");
    }
  };

  // Get All Events
  const getEvents = async (token) => {
    try {
      const response = await axios.get(
        "http://localhost:3000/api/events",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setEvents(response.data);

    } catch (error) {
      setMessage("Unable to load events");
    }
  };
  // Search Events
const handleSearch = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      `http://localhost:3000/api/events/search?name=${searchName}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setEvents(response.data);
    setMessage("Search completed");

  } catch (error) {
    setMessage("Search failed");
  }
};
  // Get My Bookings
const getBookings = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      "http://localhost:3000/api/bookings/me",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setBookings(response.data);

  } catch (error) {
    setMessage("Unable to load bookings");
  }
};
// Book Tickets
const handleBook = async (eventId) => {
  const tickets = Number(prompt("How many tickets do you want?"));

  if (!Number.isInteger(tickets) || tickets < 1) {
    alert("Please enter a valid ticket count");
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const response = await axios.post(
      `http://localhost:3000/api/events/${eventId}/book`,
      { tickets },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setMessage(response.data.message);
    getEvents(token);

  } catch (error) {
    setMessage(error.response?.data?.message || "Booking failed");
  }
};
// Cancel Booking
const handleCancel = async (bookingId) => {
  try {
    const token = localStorage.getItem("token");

    const response = await axios.post(
      `http://localhost:3000/api/bookings/${bookingId}/cancel`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setMessage(response.data.message);

    getBookings();
    getEvents(token);

  } catch (error) {
    setMessage(error.response?.data?.message || "Cancellation failed");
  }
};
const [eventName, setEventName] = useState("");
const [eventCode, setEventCode] = useState("");
const [venue, setVenue] = useState("");
const [category, setCategory] = useState("");
const [date, setDate] = useState("");
const [price, setPrice] = useState("");
const [seats, setSeats] = useState("");
// Create Event
const handleCreateEvent = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await axios.post(
      "http://localhost:3000/api/events",
      {
        eventCode,
        name: eventName,
        venue,
        category,
        date,
        price: Number(price),
        availableSeats: Number(seats)
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setMessage(response.data.message);

    setEventCode("");
    setEventName("");
    setVenue("");
    setCategory("");
    setDate("");
    setPrice("");
    setSeats("");

    getEvents(token);

  } catch (error) {
    setMessage(error.response?.data?.message || "Event creation failed");
  }
};
// Delete Event
const handleDeleteEvent = async (eventId) => {
  if (!window.confirm("Are you sure you want to delete this event?")) {
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const response = await axios.delete(
      `http://localhost:3000/api/events/${eventId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setMessage(response.data.message);
    getEvents(token);

  } catch (error) {
    setMessage(error.response?.data?.message || "Delete failed");
  }
};
// Update Event
const handleUpdateEvent = async (event) => {
  const newPrice = Number(prompt("Enter new event price:", event.price));

  if (!Number.isFinite(newPrice) || newPrice < 0) {
    alert("Enter a valid price");
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const response = await axios.put(
      `http://localhost:3000/api/events/${event._id}`,
      { price: newPrice },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setMessage(response.data.message);
    getEvents(token);

  } catch (error) {
    setMessage(error.response?.data?.message || "Update failed");
  }
};
  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setEvents([]);
    setMessage("Logged out successfully");
  };

  // Event Dashboard
  if (isLoggedIn) {
    return (
      <div style={{ padding: "30px" }}>

        <h1>Event Ticket Booking</h1>

        <button onClick={handleLogout}>Logout</button>
<h3>{message}</h3>
<h2>My Bookings</h2>

{bookings.length === 0 ? (
  <p>No bookings found.</p>
) : (
  bookings.map((booking) => (
    <div key={booking._id} style={{ border: "1px solid blue", padding: "10px", margin: "10px" }}>
      <p>Event: {booking.event?.name}</p>
      <p>Tickets: {booking.tickets}</p>
      <p>Total Price: ₹{booking.totalPrice}</p>
      <p>Status: {booking.status}</p>
      {booking.status === "confirmed" && (
  <button onClick={() => handleCancel(booking._id)}>
    Cancel Booking
  </button>
 
)}
    </div>
  ))
)}
 <h2>Admin - Create Event</h2>

<input placeholder="Event Code" value={eventCode}
onChange={(e) => setEventCode(e.target.value)} /><br /><br />

<input placeholder="Event Name" value={eventName}
onChange={(e) => setEventName(e.target.value)} /><br /><br />

<input placeholder="Venue" value={venue}
onChange={(e) => setVenue(e.target.value)} /><br /><br />

<input placeholder="Category" value={category}
onChange={(e) => setCategory(e.target.value)} /><br /><br />

<input type="datetime-local" value={date}
onChange={(e) => setDate(e.target.value)} /><br /><br />

<input type="number" placeholder="Price" value={price}
onChange={(e) => setPrice(e.target.value)} /><br /><br />

<input type="number" placeholder="Available Seats" value={seats}
onChange={(e) => setSeats(e.target.value)} /><br /><br />

<button onClick={handleCreateEvent}>Create Event</button>       
<h2>Available Events</h2>

<input
  type="text"
  placeholder="Search event by name"
  value={searchName}
  onChange={(e) => setSearchName(e.target.value)}
/>

<button onClick={handleSearch}>Search</button>

<button onClick={() => getEvents(localStorage.getItem("token"))}>
  Show All Events
</button>
        {events.length === 0 ? (
          <p>No events available.</p>
        ) : (
          events.map((event) => (
            <div
              key={event._id}
              style={{
                border: "1px solid gray",
                padding: "15px",
                margin: "15px",
                borderRadius: "8px"
              }}
            >
              <h3>{event.name}</h3>

              <p>Event Code: {event.eventCode}</p>
              <p>Venue: {event.venue}</p>
              <p>Category: {event.category}</p>
              <p>Price: ₹{event.price}</p>
              <p>Available Seats: {event.availableSeats}</p>
              <button onClick={async () => {
  const seats = Number(prompt("How many seats do you want to add?"));

  if (!Number.isInteger(seats) || seats < 1) {
    alert("Enter a valid seat count");
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const response = await axios.post(
      `http://localhost:3000/api/events/${event._id}/add-seats`,
      { seats },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setMessage(response.data.message);
    getEvents(token);

  } catch (error) {
    setMessage(error.response?.data?.message || "Unable to add seats");
  }
}}>
  Add Seats
</button>
              <p>Date: {new Date(event.date).toLocaleString()}</p>
<button onClick={() => handleBook(event._id)}>
  Book Tickets
</button>
 <button onClick={() => handleDeleteEvent(event._id)}>
  Delete Event
</button>
<button onClick={() => handleUpdateEvent(event)}>
  Update Price
</button>
            </div>
          ))
        )}

      </div>
    );
  }

  // Login and Register Page
  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>

      <h1>Event Ticket Booking System</h1>

      <h2>{isLogin ? "Login" : "Register"}</h2>

      {!isLogin && (
        <>
          <input
            type="text"
            placeholder="Enter Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <br /><br />
        </>
      )}

      <input
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <br /><br />

      <input
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <br /><br />

      <button onClick={isLogin ? handleLogin : handleRegister}>
        {isLogin ? "Login" : "Register"}
      </button>

      <br /><br />

      <button onClick={() => {
        setIsLogin(!isLogin);
        setMessage("");
      }}>
        {isLogin
          ? "Create New Account"
          : "Already have an account? Login"}
      </button>

      <h3>{message}</h3>

    </div>
  );
}

export default App;