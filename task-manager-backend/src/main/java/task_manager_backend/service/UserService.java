package task_manager_backend.service;

import com.google.firebase.auth.FirebaseToken;
import org.springframework.stereotype.Service;
import task_manager_backend.entity.User;
import task_manager_backend.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User getOrCreateUser(FirebaseToken firebaseToken) {

        String firebaseUid = firebaseToken.getUid();
        String email = firebaseToken.getEmail();

        return userRepository.findByFirebaseUid(firebaseUid)
                .orElseGet(() -> {

                    User user = new User(
                            firebaseUid,
                            email
                    );

                    return userRepository.save(user);
                });
    }
}