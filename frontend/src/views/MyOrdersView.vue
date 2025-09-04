<template>
  <div style="padding: 20px;">
    <h1>My Orders</h1>
    <el-table :data="orders" v-loading="loading">
      <el-table-column prop="product.name" label="Product Name"></el-table-column>

      <el-table-column prop="price" label="Purchase Price">
        <template #default="scope">${{ scope.row.price.toFixed(2) }}</template>
      </el-table-column>

      <el-table-column prop="createdAt" label="Purchase Date">
        <template #default="scope">{{ new Date(scope.row.createdAt).toLocaleDateString() }}</template>
      </el-table-column>

      <!-- 新增：操作列 -->
      <el-table-column label="Actions">
        <template #default="scope">
          <el-button
              type="danger"
              size="small"
              @click="handleReturn(scope.row._id)">
            Return Item
          </el-button>
        </template>
      </el-table-column>

    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import apiClient from '../api';
import { ElMessage, ElMessageBox } from 'element-plus';

const orders = ref([]);
const loading = ref(true);

const fetchOrders = async () => {
  loading.value = true;
  try {
    const { data } = await apiClient.get('/orders/myorders');
    orders.value = data;
  } catch (error) {
    ElMessage.error('Failed to fetch orders.');
  } finally {
    loading.value = false;
  }
};

onMounted(fetchOrders);

// 新增：处理退货的函数
const handleReturn = (orderId) => {
  ElMessageBox.confirm(
      'Are you sure you want to return this item? The product will be available for sale again.',
      'Confirm Return',
      {
        confirmButtonText: 'Yes, Return it',
        cancelButtonText: 'Cancel',
        type: 'warning',
      }
  ).then(async () => {
    // 用户点击了确认
    try {
      await apiClient.delete(`/orders/${orderId}`);
      ElMessage.success('Item returned successfully!');
      // 刷新订单列表
      fetchOrders();
    } catch (error) {
      ElMessage.error(error.response?.data?.message || 'Failed to return the item.');
    }
  }).catch(() => {
    // 用户点击了取消
    ElMessage.info('Return canceled.');
  });
};
</script>