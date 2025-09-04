import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import ProductView from '../views/ProductView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import CreateProductView from '../views/CreateProductView.vue';
import MyOrdersView from '../views/MyOrdersView.vue';

const routes = [
    { path: '/', name: 'Home', component: HomeView },
    { path: '/product/:id', name: 'Product', component: ProductView, props: true },
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/register', name: 'Register', component: RegisterView },
    { path: '/create', name: 'CreateProduct', component: CreateProductView },
    { path: '/my-orders', name: 'MyOrders', component: MyOrdersView },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;