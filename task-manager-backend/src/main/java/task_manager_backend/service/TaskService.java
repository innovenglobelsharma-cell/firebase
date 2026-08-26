package task_manager_backend.service;

import org.springframework.stereotype.Service;
import task_manager_backend.entity.Task;
import task_manager_backend.entity.User;
import task_manager_backend.repository.TaskRepository;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public Task createTask(String title, String description, User user) {

        Task task = new Task(
                title,
                description,
                user
        );

        return taskRepository.save(task);
    }

    public List<Task> getTasks(User user) {

        return taskRepository.findByUser(user);
    }

    public Task getTask(Long id, User user) {

        return taskRepository.findByIdAndUser(id, user)
                .orElseThrow(() ->
                        new RuntimeException("Task not found"));
    }

    public Task updateTask(
            Long id,
            String title,
            String description,
            boolean completed,
            User user) {

        Task task = taskRepository.findByIdAndUser(id, user)
                .orElseThrow(() ->
                        new RuntimeException("Task not found"));

        task.setTitle(title);
        task.setDescription(description);
        task.setCompleted(completed);

        return taskRepository.save(task);
    }

    public void deleteTask(Long id, User user) {

        Task task = taskRepository.findByIdAndUser(id, user)
                .orElseThrow(() ->
                        new RuntimeException("Task not found"));

        taskRepository.delete(task);
    }
}