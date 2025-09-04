<template>
  <!-- Element Plus 的导航菜单 -->
  <el-menu mode="horizontal" :router="true" style="margin-bottom: 20px;">

    <!-- 基础链接 -->
    <el-menu-item index="/">Home</el-menu-item>

    <!-- 登录后才显示的链接 -->
    <el-menu-item index="/create" v-if="isLoggedIn">List Product</el-menu-item>
    <el-menu-item index="/my-orders" v-if="isLoggedIn">My Orders</el-menu-item>

    <!-- 这个 div 会把右侧的菜单项推到最右边 -->
    <div class="flex-grow" />

    <!-- 未登录时显示的链接 -->
    <el-menu-item index="/login" v-if="!isLoggedIn">Login</el-menu-item>
    <el-menu-item index="/register" v-if="!isLoggedIn">Register</el-menu-item>

    <!-- 登录后显示的用户菜单 -->
    <el-sub-menu index="user-menu" v-if="isLoggedIn">
      <template #title>{{ username }}</template>
      <!-- 关键修复：这里的 click 事件直接调用 logout 函数 -->
      <el-menu-item @click="handleLogout">Logout</el-menu-item>
    </el-sub-menu>

  </el-menu>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute(); // 监听路由变化

// 响应式变量，用于控制UI显示
const isLoggedIn = ref(false);
const username = ref('');

// 定义一个函数来更新登录状态
const updateLoginStatus = () => {
  const userInfo = localStorage.getItem('userInfo');
  if (userInfo) {
    isLoggedIn.value = true;
    username.value = JSON.parse(userInfo).username || 'User';
  } else {
    isLoggedIn.value = false;
    username.value = '';
  }
};

// 关键修复：定义一个清晰的 handleLogout 函数
const handleLogout = () => {
  localStorage.removeItem('userInfo');
  updateLoginStatus(); // 更新UI
  router.push('/login'); // 跳转到登录页
};

// 监听路由变化，以便在页面跳转后（如登录、登出）能立刻刷新导航栏的状态
watch(
    () => route.path,
    () => {
      updateLoginStatus();
    },
    { immediate: true } // 立即执行一次，确保初始加载时状态正确
);
</script>

<style scoped>
.flex-grow {
  flex-grow: 1;
}
</style>