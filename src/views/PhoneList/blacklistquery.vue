<template>
  <div class="app-container">
    <el-tabs type="border-card"
             v-model="activeName">
      <el-tab-pane label="查询"
                   name="first">
        <div v-show="activeName === 'first'">
          <table-list-query></table-list-query>
        </div>
      </el-tab-pane>
      <el-tab-pane label="所有"
                   name="second">
        <div v-show="activeName === 'second'">
          <table-list-all ref="tablelistall"></table-list-all>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

  <script>
import tableListQuery from "./components/tableListQuery";
import tableListAll from "./components/tableListAll";

export default {
  name: "phonelistquery",
  components: { tableListQuery, tableListAll },
  computed: {},
  watch: {
    activeName (value) {
      if (value == 'second') {
        this.$refs.tablelistall.getDataFirstPage()
      }
    }
  },
  data () {
    return { activeName: "first" };
  },
  methods: {},
};
</script>

  <style scoped>
</style>
