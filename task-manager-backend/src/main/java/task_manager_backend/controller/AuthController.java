package task_manager_backend.controller;

import com.google.firebase.auth.FirebaseToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import task_manager_backend.entity.User;
import task_manager_backend.service.UserService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/verify")
    public String verifyToken(Authentication authentication) {

        FirebaseToken firebaseToken =
                (FirebaseToken) authentication.getPrincipal();

        User user = userService.getOrCreateUser(firebaseToken);

        return "Authenticated! Database User ID: "
                + user.getId()
                + ", Firebase UID: "
                + user.getFirebaseUid();
    }
}