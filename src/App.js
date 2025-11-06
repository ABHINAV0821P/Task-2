import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://127.0.0.1:5000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [error, setError] = useState(null); // State to hold error messages
  const [editingTaskId, setEditingTaskId] = useState(null); // ID of the task being edited
  const [editingTaskText, setEditingTaskText] = useState(""); // Text of the task being edited

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setError(null); // Clear previous errors
        const response = await axios.get(`${API_URL}/tasks`);
        setTasks(response.data);
      } catch (error) {
        console.error("Error fetching tasks:", error);
        setError("Failed to load tasks. Please ensure the backend is running.");
      }
    };
    fetchTasks();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      setError(null); // Clear previous errors
      const response = await axios.post(`${API_URL}/tasks`, { title: newTaskTitle });
      setTasks([...tasks, response.data]);
      setNewTaskTitle("");
    } catch (error) {
      console.error("Error adding task:", error);
      // Set a user-friendly error message
      setError("Failed to add task. The server might be down or the title is invalid.");
    }
  };

  // Function to handle deleting a task
  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`${API_URL}/tasks/${taskId}`);
      // Filter out the deleted task from the state
      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (error) {
      console.error("Error deleting task:", error);
      setError("Failed to delete task.");
    }
  };

  // Function to handle toggling a task's completion status
  const handleToggleComplete = async (taskToUpdate) => {
    try {
      const response = await axios.put(`${API_URL}/tasks/${taskToUpdate.id}`, {
        completed: !taskToUpdate.completed
      });
      // Update the specific task in the state
      setTasks(tasks.map(task =>
        task.id === taskToUpdate.id ? response.data : task
      ));
    } catch (error) {
      console.error("Error updating task:", error);
      setError("Failed to update task.");
    }
  };

  // Function to handle starting an edit
  const handleStartEdit = (task) => {
    setEditingTaskId(task.id);
    setEditingTaskText(task.title);
  };

  // Function to handle canceling an edit
  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setEditingTaskText("");
  };

  // Function to save an edited task
  const handleSaveEdit = async (taskId) => {
    if (!editingTaskText.trim()) {
      setError("Task title cannot be empty.");
      return;
    }
    try {
      setError(null);
      const response = await axios.put(`${API_URL}/tasks/${taskId}`, {
        title: editingTaskText
      });
      // Update the tasks state with the updated task
      setTasks(tasks.map(task =>
        task.id === taskId ? response.data : task
      ));
      // Exit editing mode
      handleCancelEdit();
    } catch (error) {
      console.error("Error saving task:", error);
      setError("Failed to save task.");
    }
  };

  return (
    <div className="app-container">
      <h1>Task Manager</h1>
      <form onSubmit={handleAddTask} className="add-task-form">
        {/* Display the error message if it exists */}
        {error && <p className="error-message">{error}</p>}

        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="What needs to be done?"
        />
        <button type="submit" className="btn btn-primary">Add Task</button>
      </form>
      <ul className="task-list">
        {tasks.map(task => (
          <li key={task.id} className={task.completed ? 'completed' : ''}>
            {editingTaskId === task.id ? (
              // -- EDITING VIEW --
              <>
                <input
                  type="text"
                  value={editingTaskText}
                  onChange={(e) => setEditingTaskText(e.target.value)}
                  className="edit-input"
                />
                <button onClick={() => handleSaveEdit(task.id)} className="btn btn-small btn-save">Save</button>
                <button onClick={handleCancelEdit} className="btn btn-small btn-cancel">Cancel</button>
              </>
            ) : (
              // -- NORMAL VIEW --
              <>
                <span className="task-title" onClick={() => handleToggleComplete(task)}>{task.title}</span>
                <button onClick={() => handleStartEdit(task)} className="btn btn-small btn-edit">Edit</button>
                <button onClick={() => handleDeleteTask(task.id)} className="btn-delete">&times;</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
