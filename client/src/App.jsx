import { useEffect, useState,useMemo } from "react";
import io from "socket.io-client";
import { Container, Typography, TextField, Button, Box,Stack } from "@mui/material";

const App = () => {
  const [message, setMessage] = useState(" ");
  const [room,setRoom]=useState("");
  const [socketId,setSocketId]=useState("");
  const [messages,setMessages]= useState([]);
  const [roomName,setRoomName]= useState("")
  console.log(messages);

  const handleMessageChange = (e) => {
    setMessage(e.target.value);
  };
  const handleRoomChange = (e) => {
    setRoom(e.target.value);
  };
  const handleRoomNameChange = (e) => {
    setRoomName(e.target.value);
  };

  const handleRoomNameSubmit=(e)=>{
    e.preventDefault();
    socket.emit("join-room",roomName);
    setRoomName('')
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    socket.emit("message", {message,room});
    setMessage("");
    setRoom("")

  };
  const socket = useMemo(()=>io("http://localhost:3005",{withCredentials:true}),[])
  useEffect(() => {
    socket.on("connect", () => {
      setSocketId(socket.id)
      console.log("Connected", socket.id);
    });
    socket.on("recieve-message",(data)=>{
      setMessages((messages)=>[...messages,data])
      console.log(data);
    })

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <>
      <Container sx={{ textAlign: "center" }}>
        <Typography variant="h3">Welcome to socket io</Typography>
        <Typography variant ="h5" >{socketId}</Typography>

        <form onSubmit={handleRoomNameSubmit}>
            <TextField
              variant="outlined"
              label="RoomName"
              sx={{ mx: 2, mt: 5 }}
              value={roomName}
              onChange={(e) => handleRoomNameChange(e)}
            ></TextField>
             <Button variant="contained" type="submit">
              Submit
            </Button>
        </form>



        <form onSubmit={handleSubmit}>
          <Box>
            <TextField
              variant="outlined"
              label="Message"
              sx={{ mx: 2, mt: 5 }}
              value={message}
              onChange={(e) => handleMessageChange(e)}
            ></TextField>

            <TextField
              variant="outlined"
              label="Room"
              sx={{ mx: 2, mt: 5,mb:2 }}
              value={room}
              onChange={(e) => handleRoomChange(e)}
            ></TextField>
            <Button variant="contained" type="submit">
              Submit
            </Button>
          </Box>
        </form>

        <Stack>
          {messages.map((m,i)=>(
            <Typography variant="h5" key={i}>{m}</Typography>
         ))}
        </Stack>
      </Container>
    </>
  );
};

export default App;
