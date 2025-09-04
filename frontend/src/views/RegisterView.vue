<template>
  <div style="width: 300px; margin: 50px auto;">
    <el-card>
      <h2>Register</h2>
      <el-form @submit.prevent="handleRegister">
        <el-form-item label="Username">
          <el-input v-model="username"></el-input>
        </el-form-item>
        <el-form-item label="Password">
          <el-input type="password" v-model="password"></el-input>
        </el-form-item>
        <el-button type="success" native-type="submit">Register</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import apiClient from '../api';

const username = ref('');
const password = ref('');
const router = useRouter();

const handleRegister = async () => {
  try {
    await apiClient.post('/auth/register', { username: username.value, password: password.value });
    alert('Registration successful');
    router.push('/login');
  } catch (error) {
    alert(error.response.data.message);
  }
};
</script>