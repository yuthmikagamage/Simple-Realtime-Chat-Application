import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const socket = useRef(null);
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [destination, setDestination] = useState("");
  const [list, setList] = useState([]);

  const onConnect = () => {
    socket.current.send(
      JSON.stringify({
        type: "connect",
        name,
      })
    );
  };

  const onSend = () => {
    socket.current.send(
      JSON.stringify({
        type: "message",
        text,
        destination: parseInt(destination),
      })
    );
    setList((prev) => [
      ...prev,
      {
        text,
        source: {
          id: user.id,
          name: user.name,
        },
      },
    ]);
  };

  useEffect(() => {
    if (socket.current) {
      return;
    }
    socket.current = new WebSocket("ws://localhost:3001");
    socket.current.addEventListener("message", (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "connect-done") {
        setUser({ name: data.name, id: data.id });
      } else {
        setList((prev) => [...prev, data]);
      }
    });
  }, []);

  if (!user) {
    return (
      <div className="app">
        <div className="login-form">
          <input
            className="name-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />
          <button onClick={onConnect}>Connect</button>
        </div>
      </div>
    );
  } else {
    return (
      <div className="app">
        <div className="chat-container">
          <h3 className="welcome-header">
            Welcome {user.name} ({user.id})
          </h3>
          <div className="message-form">
            <div className="input-row">
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter destination id"
              />
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter message"
              />
              <button onClick={onSend}>Send</button>
            </div>
          </div>
          <div className="messages-container">
            {list.map((item, index) => (
              <div key={index} className="message">
                <span className="message-sender">
                  {item.source.name} ({item.source.id}):
                </span>
                <span className="message-text">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
}

export default App;
