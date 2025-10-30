// app/(tabs)/edit.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator
} from 'react-native';
import { db } from '../../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { CLOUDINARY_UPLOAD_URL, CLOUDINARY_CONFIG } from '../../constants/cloudinary';
import { IconSymbol } from '@/components/ui/icon-symbol';

const EditUserScreen = () => {
  const { id, username, email, password, image } = useLocalSearchParams();
  const [formData, setFormData] = useState({
    username: username as string || '',
    email: email as string || '',
    password: password as string || '',
  });
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (image) {
      setImageUrl(image as string);
    }
  }, [image]);

  // Hàm upload ảnh lên Cloudinary
  const uploadImageToCloudinary = async (imageUri: string) => {
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'upload.jpg',
    } as any);
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
    formData.append('cloud_name', CLOUDINARY_CONFIG.cloudName);

    try {
      const response = await fetch(CLOUDINARY_UPLOAD_URL, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = await response.json();
      
      if (data.secure_url) {
        return data.secure_url;
      } else {
        throw new Error('Upload failed: ' + data.error?.message);
      }
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Cần quyền truy cập thư viện ảnh!');
        return;
      }

      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });

      console.log("🟡 Picker result:", pickerResult);

      if (pickerResult.canceled || !pickerResult.assets[0]) {
        console.log("🟡 User canceled image selection");
        return;
      }

      setUploading(true);
      const imageUri = pickerResult.assets[0].uri;
      
      console.log("🟡 Selected image URI:", imageUri);
      
      // Hiển thị ảnh tạm thời
      setImageUrl(imageUri);
      
      console.log("🟡 Uploading to Cloudinary...");
      
      // Upload lên Cloudinary
      const cloudinaryUrl = await uploadImageToCloudinary(imageUri);
      console.log("🟢 Cloudinary URL received:", cloudinaryUrl);
      
      setImageUrl(cloudinaryUrl);
      
    } catch (error: any) {
      console.error('Image picker error:', error);
      Alert.alert('Lỗi', 'Không thể tải ảnh lên: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const updateUser = async () => {
    const { username, email, password } = formData;
    
    if (!username || !email || !password) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    setLoading(true);
    try {
      const userRef = doc(db, "Users", id as string);
      await updateDoc(userRef, {
        username,
        email,
        password,
        image: imageUrl || '', // Lưu URL từ Cloudinary
        // Đã xóa updatedAt
      });

      Alert.alert('Thành công', 'Đã cập nhật user thành công');
      router.back();
    } catch (error: any) {
      console.error("🔴 Error updating user:", error);
      Alert.alert('Lỗi', 'Không thể cập nhật user: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

return (
    <ScrollView
      contentContainerStyle={styles.scrollView}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.headerContainer}>
        <View style={styles.iconCircle}>
          <Text style={styles.iconText}>✨</Text>
        </View>
        <Text style={styles.title}>Tạo người dùng mới</Text>
      </View>

      {/* Form container */}
      <View style={styles.formContainer}>
        {/* Avatar picker */}
        <TouchableOpacity
          style={styles.avatarContainer}
          onPress={pickImage}
          disabled={uploading}
        >
          {uploading ? (
            <Image source={{ uri: imageUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderIcon}>📷</Text>
            </View>
          )}
          <View style={styles.cameraIconBadge}>
            <Text style={styles.cameraIcon}>📸</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.avatarHint}>Chọn ảnh đại diện (tùy chọn)</Text>

        {/* Username input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputLabelContainer}>
            <Text style={styles.inputIcon}>👤</Text>
            <Text style={styles.label}>Username</Text>
          </View>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Nhập username"
              value={formData.username}
              onChangeText={(value) => handleInputChange('username', value)}
              autoCapitalize="none"
              placeholderTextColor="#94a3b8"
            />
          </View>
        </View>

        {/* Email input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputLabelContainer}>
            <Text style={styles.inputIcon}>📧</Text>
            <Text style={styles.label}>Email</Text>
          </View>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Nhập email"
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor="#94a3b8"
            />
          </View>
        </View>

        {/* Password input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputLabelContainer}>
            <Text style={styles.inputIcon}>🔒</Text>
            <Text style={styles.label}>Mật khẩu</Text>
          </View>
          <View style={styles.inputWrapper}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Tối thiểu 6 ký tự"
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
              placeholderTextColor="#94a3b8"
            />
            
          </View>
        </View>

        {/* Add button */}
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={updateUser}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <IconSymbol name="checkmark" size={20} color="#FFFFFF" />
              <Text style={styles.buttonText}>Cập nhật người dùng</Text>
            </>
          )}
        </TouchableOpacity>
        </View>
       </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  scrollView: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    paddingTop: 40,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconText: {
    fontSize: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
  },
  formContainer: {
    backgroundColor: "#fff",
    padding: 28,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  avatarContainer: {
    alignSelf: "center",
    marginBottom: 8,
    position: "relative",
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: "#10b981",
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#f8fafc",
    borderWidth: 3,
    borderStyle: "dashed",
    borderColor: "#10b981",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarPlaceholderIcon: {
    fontSize: 40,
  },
  cameraIconBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#10b981",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  cameraIcon: {
    fontSize: 14,
  },
  avatarHint: {
    textAlign: "center",
    fontSize: 12,
    color: "#94a3b8",
    marginBottom: 20,
    fontStyle: "italic",
  },
  inputContainer: {
    marginBottom: 18,
  },
  inputLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  inputIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  label: {
    fontSize: 14,
    color: "#475569",
    fontWeight: "600",
  },
  inputWrapper: {
    position: "relative",
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    padding: 16,
    fontSize: 15,
    color: "#1e293b",
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: "absolute",
    right: 16,
    top: 16,
    padding: 4,
  },
  eyeIcon: {
    fontSize: 20,
  },
  button: {
    backgroundColor: "#10b981",
    padding: 18,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "center",
    shadowColor: "#10b981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: "#94a3b8",
    shadowOpacity: 0,
  },
  buttonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "bold",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  loginLink: {
    color: "#10b981",
    fontSize: 14,
    fontWeight: "bold",
  },
  footerDecoration: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
    gap: 12,
  },
  decorationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#cbd5e1",
  },
  decorationDotLarge: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10b981",
  },
});

export default EditUserScreen;