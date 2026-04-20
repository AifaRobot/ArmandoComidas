package com.armandocomidas.config;

import com.armandocomidas.entity.Role;
import com.armandocomidas.entity.User;
import com.armandocomidas.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class BotUserInitializer implements CommandLineRunner {

    public static final String BOT_EMAIL = "whatsapp@armandocomidas.com";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.existsByEmail(BOT_EMAIL)) return;
        User bot = new User();
        bot.setEmail(BOT_EMAIL);
        bot.setName("WhatsApp Bot");
        bot.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        bot.setRole(Role.USER);
        userRepository.save(bot);
    }
}
