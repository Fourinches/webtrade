<template>
  <div style="width: 300px; margin: 50px auto;">
    <el-card>
      <h2>Login</h2>
      <el-form @submit.prevent="handleLogin">
        <el-form-item label="Username">
          <el-input v-model="username"></el-input>
        </el-form-item>
        <el-form-item label="Password">
          <el-input type="password" v-model="password"></el-input>
        </el-form-item>
        <el-button type="primary" native-type="submit">Login</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import apiClient from '../api';
import { ElMessage } from 'element-plus'; // 引入ElMessage

const username = ref('');
const password = ref('');
const router = useRouter();

const handleLogin = async () => {
  try {
    const { data } = await apiClient.post('/auth/login', {
      username: username.value,
      password: password.value
    });

    // 关键修复：确保将后端返回的整个对象（包含token）字符串化后存入
    localStorage.setItem('userInfo', JSON.stringify(data));

    ElMessage.success('Login successful!'); // 给出成功提示
    router.push('/'); // 登录成功后跳转到首页
  } catch (error) {
    // 给出明确的错误提示
    ElMessage.error(error.response?.data?.message || 'Invalid credentials');
  }
};
</script>