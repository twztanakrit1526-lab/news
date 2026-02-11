import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";
import axios from "axios";

/* ===== Mock Users ===== */
const USERS = [
  { username: "admin", password: "1234", role: "admin" },
  { username: "user", password: "1234", role: "user" },
];

/* ===== HOME ===== */
function Home() {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get("https://jsonplaceholder.typicode.com/posts")
      .then((res) => setData(res.data.slice(0, 5)));
  }, []);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold text-blue-700">📰 ข่าวสาร</h1>
        <Link
          to="/login"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Login
        </Link>
      </div>

      {data.map((item) => (
        <div key={item.id} className="bg-white p-4 mb-3 rounded shadow">
          <h3 className="font-bold">{item.title}</h3>
          <p className="text-sm text-gray-600">{item.body}</p>
        </div>
      ))}
    </div>
  );
}

/* ===== LOGIN ===== */
function Login({ setIsLoggedIn, setRole }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const foundUser = USERS.find(
      (u) => u.username === username && u.password === password
    );

    if (!foundUser) {
      alert("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
      return;
    }

    setIsLoggedIn(true);
    setRole(foundUser.role);
    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("role", foundUser.role);

    navigate("/admin");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-xl w-96 shadow"
      >
        <h1 className="text-2xl font-bold text-center mb-6">🔐 Login</h1>

        <input
          className="w-full p-2 border rounded mb-3"
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          className="w-full p-2 border rounded mb-3"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="w-full bg-blue-600 text-white py-2 rounded">
          Login
        </button>

        <p className="text-center text-sm mt-4">
          <Link to="/" className="text-blue-600">
            ← กลับหน้า Home
          </Link>
        </p>
      </form>
    </div>
  );
}

/* ===== ADMIN ===== */
function Admin({ setIsLoggedIn }) {
  const [data, setData] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("https://jsonplaceholder.typicode.com/posts")
      .then((res) => setData(res.data.slice(0, 5)));
  }, []);

  const handleAddPost = async (e) => {
    e.preventDefault();
    const res = await axios.post(
      "https://jsonplaceholder.typicode.com/posts",
      { title: newTitle, body: newBody, userId: 1 }
    );
    setData([res.data, ...data]);
    setNewTitle("");
    setNewBody("");
  };

  const handleDelete = (id) => {
    if (window.confirm("ต้องการลบใช่หรือไม่?")) {
      setData(data.filter((item) => item.id !== id));
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">Admin Panel</h1>
        <button onClick={handleLogout} className="text-red-500">
          Logout
        </button>
      </div>

      <form
        onSubmit={handleAddPost}
        className="bg-white p-4 rounded shadow mb-6"
      >
        <input
          className="w-full p-2 border mb-2"
          placeholder="หัวข้อข่าว"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <textarea
          className="w-full p-2 border mb-2"
          placeholder="เนื้อหาข่าว"
          value={newBody}
          onChange={(e) => setNewBody(e.target.value)}
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          เพิ่มข่าว
        </button>
      </form>

      {data.map((item) => (
        <div
          key={item.id}
          className="bg-white p-4 mb-3 rounded shadow flex justify-between"
        >
          <div>
            <h3 className="font-bold">{item.title}</h3>
            <p className="text-sm">{item.body}</p>
          </div>
          <button
            onClick={() => handleDelete(item.id)}
            className="text-red-500"
          >
            ลบ
          </button>
        </div>
      ))}

      <Link to="/" className="text-blue-600 block mt-6">
        ← กลับหน้า Home
      </Link>
    </div>
  );
}

/* ===== APP ===== */
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const savedLogin = localStorage.getItem("isLoggedIn");
    const savedRole = localStorage.getItem("role");

    if (savedLogin === "true" && savedRole) {
      setIsLoggedIn(true);
      setRole(savedRole);
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/login"
          element={
            isLoggedIn ? (
              <Navigate to="/admin" />
            ) : (
              <Login setIsLoggedIn={setIsLoggedIn} setRole={setRole} />
            )
          }
        />

        <Route
          path="/admin"
          element={
            isLoggedIn && role === "admin" ? (
              <Admin setIsLoggedIn={setIsLoggedIn} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}