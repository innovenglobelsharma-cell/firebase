package task_manager_backend.config;

import java.io.FileInputStream;
import java.io.IOException;

import org.springframework.context.annotation.Configuration;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;

@Configuration
public class FirebaseConfig {

    public FirebaseConfig() throws IOException {

        FileInputStream serviceAccount =
                new FileInputStream("task-manager-demo-4e628-firebase-adminsdk-fbsvc-e9838b5510.json");

        FirebaseOptions options = FirebaseOptions.builder()
                .setCredentials(
                        GoogleCredentials.fromStream(serviceAccount)
                )
                .build();

        FirebaseApp.initializeApp(options);
    }
}