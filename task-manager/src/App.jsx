import { useEffect, useState } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "./api/taskApi";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
  });
  const [user, setUser] = useState(null);
  const handleToggleTask = async (task) => {
    try {
      const updatedTask = await updateTask(task.id, {
        title: task.title,
        description: task.description,
        completed: !task.completed,
      });

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === updatedTask.id ? updatedTask : currentTask,
        ),
      );
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();

    try {
      const createdTask = await createTask({
        title: newTask.title,
        description: newTask.description,
        completed: false,
      });

      setTasks((currentTasks) => [...currentTasks, createdTask]);

      setNewTask({
        title: "",
        description: "",
      });
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      );
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  useEffect(() => {
    if (!user) {
      return;
    }

    const loadTasks = async () => {
      try {
        const data = await getTasks();

        console.log("Tasks from backend:", data);

        setTasks(data);
      } catch (error) {
        console.error("Failed to load tasks:", error);
      }
    };

    loadTasks();
  }, [user]);

  const handleRegister = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      setUser(userCredential.user);

      console.log("Registered:", userCredential.user);
    } catch (error) {
      console.error("Registration error:", error);
    }
  };

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );

      setUser(userCredential.user);

      console.log("Logged in:", userCredential.user);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setTasks([]);

      console.log("Logged out");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const callBackend = async () => {
    try {
      const idToken = await user.getIdToken();
      console.log(await user.getIdToken());

      const response = await fetch("http://localhost:8080/api/auth/verify", {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });

      const result = await response.text();

      console.log(result);
    } catch (error) {
      console.error("Backend error:", error);
    }
  };

  return (
    <div>
      <h1>Task Manager</h1>

      {!user ? (
        <>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div>
            <button onClick={handleRegister}>Register</button>
            <button onClick={handleLogin}>Login</button>
          </div>
        </>
      ) : (
        <>
          <h2>Welcome!</h2>

          <p>Email: {user.email}</p>
          <p>Firebase UID: {user.uid}</p>

          <button onClick={callBackend}>Test Backend Authentication</button>

          <h2>Your Tasks</h2>
          {tasks.length === 0 ? (
            <p>No tasks yet.</p>
          ) : (
            <ul>
              {tasks.map((task) => (
                <li key={task.id}>
                  <strong>{task.title}</strong>

                  <p>{task.description}</p>

                  <p>
                    Status: {task.completed ? "Completed" : "Not completed"}
                  </p>

                  <button onClick={() => handleToggleTask(task)}>
                    {task.completed ? "Mark incomplete" : "Mark complete"}
                  </button>
                  <button onClick={() => handleDeleteTask(task.id)}>Delete</button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleCreateTask}>
            <input
              type="text"
              placeholder="Task title"
              value={newTask.title}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  title: e.target.value,
                })
              }
            />

            <input
              type="text"
              placeholder="Description"
              value={newTask.description}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  description: e.target.value,
                })
              }
            />

            <button type="submit">Add Task</button>
            
          </form>

          <button onClick={handleLogout}>Logout</button>
        </>
      )}
    </div>
  );
}

export default App;
