import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://localhost:3000/api',
});

// 使用 Axios 拦截器，为每一个发出的请求添加 Authorization 头
apiClient.interceptors.request.use(
    (config) => {
        // 1. 从 localStorage 中读取存储的用户信息字符串
        const userInfoString = localStorage.getItem('userInfo');

        if (userInfoString) {
            // 2. 将字符串解析回 JavaScript 对象
            const userInfo = JSON.parse(userInfoString);

            // 3. 检查对象中是否存在 token
            if (userInfo && userInfo.token) {
                // 4. 关键修复：以 "Bearer " + token 的格式设置 Authorization 请求头
                config.headers.Authorization = `Bearer ${userInfo.token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default apiClient;