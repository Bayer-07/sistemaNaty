package com.natyapp.geladeira.services;

import com.natyapp.geladeira.models.User;
import com.natyapp.geladeira.repositories.UserRepository;
import com.natyapp.geladeira.dto.UserDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;

    public UserDTO createUser(UserDTO userDTO) {
        User user = new User();
        user.setName(userDTO.getName());
        user.setPhone(userDTO.getPhone());
        user.setIsNatyAppMember(userDTO.getIsNatyAppMember() != null ? userDTO.getIsNatyAppMember() : false);
        user.setIsActive(userDTO.getIsActive() == null || userDTO.getIsActive());
        
        User savedUser = userRepository.save(user);
        return convertToDTO(savedUser);
    }

    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        return convertToDTO(user);
    }

    public UserDTO getUserByPhone(String phone) {
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        return convertToDTO(user);
    }

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public UserDTO updateUser(Long id, UserDTO userDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        
        user.setName(userDTO.getName());
        user.setPhone(userDTO.getPhone());
        user.setIsNatyAppMember(userDTO.getIsNatyAppMember());
        user.setIsActive(userDTO.getIsActive() == null ? user.getIsActive() : userDTO.getIsActive());
        
        User updatedUser = userRepository.save(user);
        return convertToDTO(updatedUser);
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    private UserDTO convertToDTO(User user) {
        return new UserDTO(
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getIsNatyAppMember(),
                user.getIsActive()
        );
    }
}
