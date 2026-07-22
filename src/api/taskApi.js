const BACKEND_URL = 'http://localhost:8000';
const TASK_STORAGE_KEY = 'prophet_estate_celery_tasks';

// Memory storage for mock tasks when backend is offline
const mockTasksStore = new Map();

/**
 * Get all tasks stored in localStorage
 */
export function getStoredTasks() {
  try {
    const data = localStorage.getItem(TASK_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Failed to read stored tasks:", err);
    return [];
  }
}

/**
 * Save tasks list to localStorage
 */
export function saveTasksToStore(tasks) {
  try {
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error("Failed to save tasks:", err);
  }
}

/**
 * Helper to update a single task item in localStorage
 */
export function updateStoredTask(updatedTask) {
  const tasks = getStoredTasks();
  const index = tasks.findIndex(t => t.task_id === updatedTask.task_id);
  if (index >= 0) {
    tasks[index] = { ...tasks[index], ...updatedTask };
  } else {
    tasks.unshift(updatedTask);
  }
  saveTasksToStore(tasks);
  return tasks;
}

/**
 * Send async prediction request to Celery Queue endpoint or simulate mock fallback
 */
export async function createAsyncTask(payload) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/v1/predict/async`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sqft_living: Number(payload.sqft_living),
        bedrooms: Number(payload.bedrooms),
        bathrooms: Number(payload.bathrooms),
        view: Number(payload.view),
        waterfront: Number(payload.waterfront),
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const taskObj = {
        task_id: data.task_id || `task-${Date.now()}`,
        status: data.status || 'QUEUED',
        progress: 0,
        payload,
        created_at: new Date().toISOString(),
        is_mock: false,
      };
      updateStoredTask(taskObj);
      return taskObj;
    }
  } catch (err) {
    console.warn("FastAPI Celery endpoint offline, activating Frontend Mock Queue Fallback:", err);
  }

  // --- Fallback Mock Queue Engine ---
  const taskId = `celery-mock-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const sqft = Number(payload.sqft_living) || 2000;
  const basePrice = sqft * 180 + payload.bedrooms * 15000 + payload.bathrooms * 12000 + payload.view * 25000 + payload.waterfront * 120000;

  const mockTask = {
    task_id: taskId,
    status: 'QUEUED',
    progress: 0,
    payload,
    created_at: new Date().toISOString(),
    completed_at: null,
    is_mock: true,
    result: {
      predicted_price: Math.round(basePrice),
      currency: "USD",
      confidence: 0.94,
      model: "XGBoost (Celery Worker Mock)",
    },
    error: null,
    step: 0,
  };

  mockTasksStore.set(taskId, mockTask);
  updateStoredTask(mockTask);
  return mockTask;
}

/**
 * Poll or fetch status for a specific Celery task
 */
export async function getTaskStatus(taskId) {
  // Check if real backend responds first
  try {
    const response = await fetch(`${BACKEND_URL}/api/v1/tasks/${taskId}`);
    if (response.ok) {
      const data = await response.json();
      updateStoredTask(data);
      return data;
    }
  } catch (err) {
    // Backend unreachable, fall through to mock handling
  }

  // Handle Mock Tasks
  if (mockTasksStore.has(taskId)) {
    const mock = mockTasksStore.get(taskId);
    mock.step += 1;

    if (mock.step === 1) {
      mock.status = 'QUEUED';
      mock.progress = 15;
    } else if (mock.step === 2) {
      mock.status = 'PROCESSING';
      mock.progress = 50;
    } else if (mock.step === 3) {
      mock.status = 'PROCESSING';
      mock.progress = 85;
    } else {
      mock.status = 'SUCCESS';
      mock.progress = 100;
      mock.completed_at = new Date().toISOString();
    }

    mockTasksStore.set(taskId, mock);
    updateStoredTask(mock);
    return mock;
  }

  // If task ID is from previously saved state
  const storedTasks = getStoredTasks();
  const existing = storedTasks.find(t => t.task_id === taskId);
  if (existing) {
    return existing;
  }

  throw new Error(`Task with ID ${taskId} not found.`);
}

/**
 * Clear task history
 */
export function clearStoredTasks() {
  localStorage.removeItem(TASK_STORAGE_KEY);
  mockTasksStore.clear();
  return [];
}
