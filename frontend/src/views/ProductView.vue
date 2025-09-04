<template>
  <div v-if="loading" v-loading="true" element-loading-text="Loading product details..." style="height: 300px;"></div>
  <el-alert v-if="error" :title="error" type="error" center show-icon :closable="false" />

  <div v-if="!loading && !error && product" style="padding: 20px;">
    <el-card>
      <h1>{{ product.name }}</h1>
      <p><strong>Description:</strong> {{ product.description }}</p>
      <p><strong>Category:</strong> {{ product.category }}</p>
      <p><strong>Seller:</strong> {{ product.seller ? product.seller.username : 'N/A' }}</p>

      <div v-if="product.purchaseType === 'fixed'">
        <h2>Price: ${{ product.price.toFixed(2) }}</h2>
        <el-button type="primary" @click="buyNow" :disabled="!isLoggedIn || isOwner">
          {{ isOwner ? 'This is your item' : 'Buy Now' }}
        </el-button>
      </div>

      <div v-if="product.purchaseType === 'auction'">
        <h2>Current Bid: ${{ product.currentBid.toFixed(2) }}</h2>
        <p><strong>Auction Ends:</strong> {{ new Date(product.auctionEndTime).toLocaleString() }}</p>
        <div v-if="isLoggedIn && !isOwner && new Date() < new Date(product.auctionEndTime)">
          <el-input-number v-model="bidAmount" :min="product.currentBid + 0.01" :precision="2"></el-input-number>
          <el-button type="warning" @click="placeBid" style="margin-left: 10px;">Place Bid</el-button>
        </div>
        <el-alert v-if="new Date() > new Date(product.auctionEndTime)" title="Auction has ended" type="info" show-icon :closable="false" />
      </div>

      <!-- ==================== 关键修复区域 START ==================== -->
      <div v-if="isOwner" style="margin-top: 20px;">
        <el-popconfirm
            title="Are you sure you want to delete this product?"
            confirm-button-text="Yes, Delete"
            cancel-button-text="No"
            @confirm="deleteProduct"
        >
          <template #reference>
            <el-button type="danger">Delete My Product</el-button>
          </template>
        </el-popconfirm>
      </div>
      <!-- ==================== 关键修复区域 END ==================== -->
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import apiClient from '../api';
import { ElMessage, ElPopconfirm } from 'element-plus';

const props = defineProps(['id']);
const router = useRouter();
const product = ref(null);
const bidAmount = ref(0);
const userInfo = ref(null);
const loading = ref(true);
const error = ref(null);

// 计算属性，用于判断登录状态和是否为物主
const isLoggedIn = computed(() => !!userInfo.value?.token);
const isOwner = computed(() => {
  if (!product.value || !userInfo.value) return false;
  // 确保比较的是字符串ID
  return product.value.seller?._id?.toString() === userInfo.value?._id?.toString();
});

// 获取商品详情的函数
const fetchProduct = async () => {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await apiClient.get(`/products/${props.id}`);
    product.value = data;
    if (data.purchaseType === 'auction') {
      bidAmount.value = data.currentBid + 1;
    }
  } catch (err) {
    error.value = 'Product not found or failed to load.';
    ElMessage.error('Product not found');
  } finally {
    loading.value = false;
  }
};

// 组件挂载时，初始化用户信息并获取商品
onMounted(() => {
  const storedUserInfo = localStorage.getItem('userInfo');
  if (storedUserInfo) {
    userInfo.value = JSON.parse(storedUserInfo);
  }
  fetchProduct();
});

// 删除商品的函数 (下架)
const deleteProduct = async () => {
  if (!isOwner.value) {
    ElMessage.error("You are not authorized to delete this product.");
    return;
  }
  try {
    await apiClient.delete(`/products/${props.id}`);
    ElMessage.success('Product has been successfully deleted.');
    router.push('/'); // 删除成功后跳转回首页
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Failed to delete product.');
  }
};

// 购买和竞价的函数保持不变
const buyNow = async () => {
  if (!isLoggedIn.value) {
    ElMessage.warning('Please log in to purchase an item.');
    router.push('/login');
    return;
  }

  try {
    await apiClient.post('/orders', { productId: props.id });
    ElMessage.success('Purchase successful! You can view it in "My Orders".');
    router.push('/my-orders');
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Purchase failed. The item may no longer be available.');
  }
};
const placeBid = async () => { /* ... */ };
</script>