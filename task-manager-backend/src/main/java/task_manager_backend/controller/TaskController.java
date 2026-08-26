package task_manager_backend.controller;

import com.google.firebase.auth.FirebaseToken;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import task_manager_backend.entity.Task;
import task_manager_backend.entity.User;
import task_manager_backend.service.TaskService;
import task_manager_backend.service.UserService;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;
    private final UserService userService;

    public TaskController(
            TaskService taskService,
            UserService userService) {

        this.taskService = taskService;
        this.userService = userService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task createTask(
            @RequestBody TaskRequest request,
            Authentication authentication) {

        User user = getCurrentUser(authentication);

        return taskService.createTask(
                request.title(),
                request.description(),
                user
        );
    }

    @GetMapping
    public List<Task> getTasks(Authentication authentication) {

        User user = getCurrentUser(authentication);

        return taskService.getTasks(user);
    }

    @GetMapping("/{id}")
    public Task getTask(
            @PathVariable Long id,
            Authentication authentication) {

        User user = getCurrentUser(authentication);

        return taskService.getTask(id, user);
    }

    @PutMapping("/{id}")
    public Task updateTask(
            @PathVariable Long id,
            @RequestBody TaskRequest request,
            Authentication authentication) {

        User user = getCurrentUser(authentication);

        return taskService.updateTask(
                id,
                request.title(),
                request.description(),
                request.completed(),
                user
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(
            @PathVariable Long id,
            Authentication authentication) {

        User user = getCurrentUser(authentication);

        taskService.deleteTask(id, user);
    }

    private User getCurrentUser(Authentication authentication) {

        FirebaseToken firebaseToken =
                (FirebaseToken) authentication.getPrincipal();

        return userService.getOrCreateUser(firebaseToken);
    }

    public record TaskRequest(
            String title,
            String description,
            boolean completed
    ) {
    }
}