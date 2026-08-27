package task_manager_backend.service;

import com.google.firebase.auth.FirebaseToken;
import org.springframework.stereotype.Service;
import task_manager_backend.entity.User;
import task_manager_backend.repository.UserRepository;

import java.util.Objects;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User getOrCreateUser(FirebaseToken firebaseToken) {

        String firebaseUid = firebaseToken.getUid();
        String email = firebaseToken.getEmail();
        String username = resolveUsername(firebaseToken, email);

        return userRepository.findByFirebaseUid(firebaseUid)
                .map(user -> updateUserIfNeeded(user, email, username))
                .orElseGet(() -> {

                    User user = new User(
                            firebaseUid,
                            email,
                            username
                    );

                    return userRepository.save(user);
                });
    }

    private User updateUserIfNeeded(User user, String email, String username) {
        if (Objects.equals(user.getEmail(), email)
                && Objects.equals(user.getUsername(), username)) {
            return user;
        }

        user.setEmail(email);
        user.setUsername(username);
        return userRepository.save(user);
    }

    private String resolveUsername(FirebaseToken firebaseToken, String email) {
        String displayName = firebaseToken.getName();
        if (displayName != null && !displayName.isBlank()) {
            return displayName.trim();
        }

        if (email != null && email.contains("@")) {
            return email.substring(0, email.indexOf('@'));
        }

        return firebaseToken.getUid();
    }
}
