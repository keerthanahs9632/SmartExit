package com.smartexit.config;

import com.smartexit.security.CustomUserDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .csrf().disable()

            .authorizeHttpRequests(auth -> auth

                // Public pages and resources
                .requestMatchers(
                    "/",
                    "/home.html",
                    "/index.html",
                    "/login",
                    "/forgot-password.html",
                    "/reset-password.html",
                    "/error",

                    "/admin.html",
                    "/student.html",
                    "/warden.html",
                    "/hod.html",
                    "/security.html",

                    "/api/auth/**",

                    "/css/**",
                    "/js/**",
                    "/assets/**",
                    "/uploads/**"
                ).permitAll()

                // Admin APIs
                .requestMatchers("/api/admin/**")
                .hasRole("ADMIN")

                // Student APIs
                .requestMatchers("/api/student/**")
                .hasRole("STUDENT")

                // Warden APIs
                .requestMatchers("/api/warden/**")
                .hasRole("WARDEN")

                // HOD APIs
                // Both HOD and HOD Alternate Professor
                // use the HOD dashboard and HOD APIs.
                .requestMatchers("/api/hod/**")
                .hasAnyRole("HOD", "HOD_ALTERNATE")

                // Staff availability APIs
                // Warden, HOD and HOD Alternate can use this.
                .requestMatchers("/api/staff/availability/**")
                .hasAnyRole("WARDEN", "HOD", "HOD_ALTERNATE")

                // Security APIs
                .requestMatchers("/api/security/**")
                .hasRole("SECURITY")

                // Everything else requires authentication
                .anyRequest().authenticated()
            )

            // We are using our own JSON login API
            .formLogin().disable()
            .httpBasic().disable()

            // Logout
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .logoutSuccessUrl("/")
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
            );

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            HttpSecurity http) throws Exception {

        AuthenticationManagerBuilder authenticationManagerBuilder =
                http.getSharedObject(AuthenticationManagerBuilder.class);

        authenticationManagerBuilder
                .userDetailsService(userDetailsService)
                .passwordEncoder(passwordEncoder());

        return authenticationManagerBuilder.build();
    }
}