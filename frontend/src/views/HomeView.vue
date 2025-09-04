<template>
  <div class="common-layout">
    <el-container>
      <el-header style="text-align: center; line-height: 60px;">
        <h1>Products for Sale</h1>
      </el-header>
      <el-main>
        <!-- 1. 加载状态：当正在请求数据时显示 -->
        <div v-if="loading" v-loading="true" element-loading-text="Loading products..." style="height: 200px;"></div>

        <!-- 2. 错误状态：当API请求失败时显示 -->
        <el-alert v-if="error" :title="error" type="error" center show-icon :closable="false" />

        <!-- 3. 空状态：当加载完成、没有错误，但商品数组为空时显示 -->
        <el-empty v-if="!loading && !error && products.length === 0" description="No products available right now." />

        <!-- 4. 成功状态：当加载完成、没有错误，且有商品时，渲染列表 -->
        <el-row :gutter="20" v-if="!loading && !error && products.length > 0">
          <el-col :span="6" v-for="product in products" :key="product._id">
            <el-card shadow="hover" @click="viewProduct(product._id)" style="cursor: pointer; margin-bottom: 20px;">
              <template #header>
                <div class="card-header">
                  <span><strong>{{ product.name }}</strong></span>
                </div>
              </template>
              <!-- 关键修复：确保安全地访问嵌套对象 -->
              <p><strong>Seller:</strong> {{ product.seller ? product.seller.username : 'N/A' }}</p>
              <p><strong>Category:</strong> {{ product.category }}</p>

              <p v-if="product.purchaseType === 'fixed'">
                <strong>Price:</strong> <span style="color: #409EFF; font-weight: bold;">${{ product.price }}</span>
              </p>
              <p v-if="product.purchaseType === 'auction'">
                <strong>Current Bid:</strong> <span style="color: #E6A23C; font-weight: bold;">${{ product.currentBid }}</span>
              </p>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import apiClient from '../api';
import { ElMessage } from 'element-plus';

const products = ref([]);
const router = useRouter();
const loading = ref(true); // 新增：用于控制加载动画
const error = ref(null);   // 新增：用于存储错误信息

// 封装一个健壮的API请求函数
const fetchProducts = async () => {
  try {
    loading.value = true; // 开始请求前，显示加载动画
    error.value = null;   // 清空之前的错误
    const response = await apiClient.get('/products');

    // 关键检查：确保返回的是一个数组
    if (Array.isArray(response.data)) {
      products.value = response.data;
    } else {
      console.error('API did not return an array:', response.data);
      products.value = []; // 如果不是数组，则置为空数组
    }

  } catch (err) {
    console.error('Failed to fetch products:', err);
    error.value = 'Could not load products. Please try again later.';
    ElMessage.error('Failed to fetch products from the server!');
  } finally {
    loading.value = false; // 无论成功或失败，请求结束后，隐藏加载动画
  }
};

// 关键：确保组件挂载后（onMounted），立即调用这个请求函数
onMounted(() => {
  fetchProducts();
});

const viewProduct = (id) => {
  router.push(`/product/${id}`);
};
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>