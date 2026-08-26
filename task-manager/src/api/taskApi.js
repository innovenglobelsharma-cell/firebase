import { auth } from "../firebase";

const API_URL = "http://localhost:8080/api";

async function getAuthToken() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("User is not logged in");
  }

  return await user.getIdToken();
}

export async function createTask(task) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    throw new Error(`Failed to create task: ${response.status}`);
  }

  return await response.json();
}

export async function getTasks() {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/tasks`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch tasks: ${response.status}`);
  }

  return await response.json();
}

export async function updateTask(id, task) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    throw new Error(`Failed to update task: ${response.status}`);
  }

  return await response.json();
}

export async function deleteTask(id) {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/tasks/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete task: ${response.status}`);
  }
}