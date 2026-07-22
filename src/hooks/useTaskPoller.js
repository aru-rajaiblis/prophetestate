import { useState, useEffect, useRef, useCallback } from 'react';
import { getTaskStatus, getStoredTasks, clearStoredTasks } from '../api/taskApi';

export function useTaskPoller(pollIntervalMs = 1500) {
  const [activeTask, setActiveTask] = useState(null);
  const [taskHistory, setTaskHistory] = useState(() => getStoredTasks());
  const [isPolling, setIsPolling] = useState(false);
  const timerRef = useRef(null);

  // Refresh history list from localStorage
  const refreshHistory = useCallback(() => {
    setTaskHistory(getStoredTasks());
  }, []);

  // Poll single task status
  const pollTask = useCallback(async (taskId) => {
    try {
      const statusData = await getTaskStatus(taskId);
      setActiveTask(statusData);
      refreshHistory();

      // Stop polling if task reaches terminal state
      if (statusData.status === 'SUCCESS' || statusData.status === 'FAILURE') {
        setIsPolling(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }
    } catch (err) {
      console.error(`Error polling task ${taskId}:`, err);
    }
  }, [refreshHistory]);

  // Start polling a specific task
  const startPolling = useCallback((task) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setActiveTask(task);
    setIsPolling(true);
    refreshHistory();

    // Immediate initial poll
    pollTask(task.task_id);

    // Set interval for ongoing polling
    timerRef.current = setInterval(() => {
      // Pause if tab is hidden to conserve resources
      if (!document.hidden) {
        pollTask(task.task_id);
      }
    }, pollIntervalMs);
  }, [pollIntervalMs, pollTask, refreshHistory]);

  // Stop polling manually
  const stopPolling = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPolling(false);
  }, []);

  // Clear all task history
  const clearHistory = useCallback(() => {
    stopPolling();
    setActiveTask(null);
    clearStoredTasks();
    setTaskHistory([]);
  }, [stopPolling]);

  // Handle Page Visibility Change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab hidden, optional logger
      } else if (isPolling && activeTask) {
        // Tab active again, poll immediately
        pollTask(activeTask.task_id);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isPolling, activeTask, pollTask]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return {
    activeTask,
    setActiveTask,
    taskHistory,
    isPolling,
    startPolling,
    stopPolling,
    clearHistory,
    refreshHistory,
  };
}
