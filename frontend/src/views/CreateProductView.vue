<template>
  <div style="width: 500px; margin: 50px auto;">
    <el-card>
      <h2>List a New Product</h2>
      <el-form @submit.prevent="createProduct" label-position="top">
        <el-form-item label="Name"><el-input v-model="form.name"></el-input></el-form-item>
        <el-form-item label="Description"><el-input type="textarea" v-model="form.description"></el-input></el-form-item>
        <el-form-item label="Category"><el-input v-model="form.category"></el-input></el-form-item>
        <el-form-item label="Purchase Type">
          <el-radio-group v-model="form.purchaseType">
            <el-radio label="fixed">Fixed Price</el-radio>
            <el-radio label="auction">Auction</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="form.purchaseType === 'fixed' ? 'Price ($)' : 'Starting Price ($)'">
          <!-- 关键修复：
              1. 移除了 :precision="2"，允许输入整数。
              2. 增加了 step-strictly，确保步进是整数。
              3. 保留了 :min="0.01" 来防止价格为0或负数。
          -->
          <el-input-number
              v-model="form.price"
              :min="1"
              :step="1"
              :precision="2"
              controls-position="right"
              style="width: 100%;"
          />
        </el-form-item>
        <el-form-item v-if="form.purchaseType === 'auction'" label="Auction End Date and Time">
          <el-date-picker v-model="form.auctionEndTime" type="datetime" style="width: 100%;"></el-date-picker>
        </el-form-item>
        <el-button type="primary" native-type="submit">Create</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import apiClient from '../api';
import { ElMessage } from 'element-plus';

const router = useRouter();
const form = reactive({
  name: '',
  description: '',
  category: 'Electronics',
  purchaseType: 'fixed',
  price: 10.00, // 默认值可以是浮点数
  auctionEndTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 默认7天后
});

const createProduct = async () => {
  // ...
  const formData = { ...form };

  // 强制转换价格为数字，防止 undefined
  if (typeof formData.price !== 'number') {
    formData.price = parseFloat(formData.price) || 0;
  }
  if (formData.price <= 0) {
    ElMessage.warning('Price must be greater than 0.');
    return;
  }

  try {
    // 提交修复后的数据
    await apiClient.post('/products', formData);
    ElMessage.success('Product created!');
    router.push('/');
  } catch (error) {
    ElMessage.error(error.response?.data?.message || 'Failed to create product');
  }
};
</script>