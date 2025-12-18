<template>
  <div id="app"
       @mousemove="mousemove">
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App',
  async mounted () {
    await this.$nextTick(() => {
      setInterval(this.checkTimeout, 60000);
    });
  },
  methods: {
    // 判断超过30分钟未操作，需重新登录
    async checkTimeout () {
      if (this.$router.currentRoute.path != "/login") {
        if (this.$store.state.idleVue.isIdle) {
          await this.$store.dispatch("user/logout");
          await this.$store.dispatch("user/resetCurrentRole");
          this.$router.push(`/login?redirect=${this.$route.fullPath}`);
          this.msg = this.$message({ type: "warning", message: "超过10分钟未操作，退出登录", duration: 0 });
        }
      }
    },
    mousemove () {
      if (!this.$store.state.idleVue.isIdle && this.msg) {
        setTimeout(() => {
          this.msg.close();
        }, 3000);
      }
    }
  }
}
</script>
