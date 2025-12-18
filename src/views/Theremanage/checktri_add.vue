<template>
  <div class="app-container">
    <el-tabs type="card"
             v-model="activeName">
      <el-tab-pane label="单笔查询"
                   name="first">
        <div v-show="activeName === 'first'">
          <table-list-query :datalist="datalist"></table-list-query>
        </div>
      </el-tab-pane>
      <el-tab-pane label="批量查询"
                   name="second">
        <div v-show="activeName === 'second'">
          <table-list-all></table-list-all>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

  <script>
import tableListQuery from "./components/tableListQuery";
import tableListAll from "./components/tableListAll";
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "checktri_add",
  components: { tableListQuery, tableListAll, Treeselect },
  computed: {},
  data () {
    return {
      activeName: "first",
      entpList: [],
      datalist: [{
        id: '',
        label: '',
        children: []
      }],
    };
  },
  async mounted () {
    await this.getEntpNo()
    await this.getOrgList()
  },
  methods: {
    // 获取机构列表
    async getOrgList () {
      // this.showModel.entpNoOptions = await getEntpNoLst();
      await getEntpList().then(res => {
        this.customerListOptions = res.data;
        const matchingItems = []
        for (let index = 0; index < res.data.length; index++) {
          const item = res.data[index]
          if (item.status == '0') {
            if (this.datalist[0].entpid == item.pentpno || !item.pentpno && this.datalist[0].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = item.entpid + '-' + item.entpname
              this.datalist[0].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
        }
        for (let index = 0; index < matchingItems.length; index++) {
          const item = matchingItems[index]
          for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
            const el = this.datalist[0].children[ex]
            if (el.entpid == item.pentpno && el.status == '0') {
              item.children = []
              item.id = item.entpid
              item.label = item.entpid + '-' + item.entpname
              el.children.push(item)
            }
          }
        }
      })
    },
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
    },
  },
};
</script>

  <style scoped>
</style>
