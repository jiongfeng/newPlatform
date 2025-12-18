<template>
  <div class="app-container">
    <el-tabs type="card"
             v-model="activeName">
      <el-tab-pane label="系统模板"
                   name="0"
                   v-if="agentid == 'E0001'">
        <div v-show="activeName === '0'">
          <bconttpla-dialog></bconttpla-dialog>
        </div>
      </el-tab-pane>
      <el-tab-pane label="用户模板"
                   name="1">
        <div v-show="activeName === '1'">
          <bconttplb-dialog></bconttplb-dialog>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import {
  getBcontTplList,
  startorstop,
  delInfo,
} from "@/api/TemplateContent/bconttpl";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getinchList } from "@/api/commonApi";
import bconttplaDialog from "./components/bconttplaDialog.vue";
import bconttplbDialog from "./components/bconttplbDialog.vue";
import { mapGetters } from "vuex";

export default {
  name: "bconttpl",
  components: { bconttplaDialog, bconttplbDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    ...mapGetters([
      'agentid'
    ]),
  },
  data () {
    var that = this;
    return {
      formModel: {
        custno: "",
        tplno: "",
        tplnm: "",
        auditstate: "",
        Branch: "", //发送机构 add by zhy 20230718
      },
      activeName: "0",
      showModel: {
        inChnlListOptions: [{ label: '不限制', value: '*' }] //系统渠道列表 add by zhy 20230710
      },
      advanceSearchFlag: false,         //展开条件显示隐藏
      advarceIconClass: 'fa fa-chevron-circle-down',              //展开条件按钮图标
      customerListOptions: [],
      switchList: [
        { value: "", label: "全部" },
        { value: "9", label: "待审" },
        { value: "0", label: "通过" },
        { value: "1", label: "驳回" },
      ],
      alltableData: [],
      tableData: [],
      loading: false,
      bconttplLists: [
        { type: "checkbox", width: 40 },
        { field: "id", title: "id", visible: false, width: 50 },
        { field: "tplno", title: "模板编号", width: 100 },
        {
          field: "Branch",
          title: "归属机构",
          width: 220,
        },
        { field: "inchnl", title: "系统渠道", width: 220 },
        { field: "tplnm", title: "模板名称" },
        { field: "auditstate", title: "审核状态", width: 80 },
        {
          field: 'usedcnt',
          title: '使用用户数',
          width: 80
        },
        { field: "state", title: "状态", width: 80 },
        { field: "lasttime", title: "最后更新时间", width: 150 },
        // { field: "example", title: "备案内容" },
        { field: "remark", title: "备注" },
      ],
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      bconttpldtl: {
        dialogVisible: false,
        type: "",
        tplid: "",
      },
      audittpl: {
        dialogVisible: false,
        id: "",
      },
      bconttpltest: {
        dialogVisible: false,
      },
      selectData: [],
    };
  },
  async mounted () {
    // await this.GetCustNoList();
    await this.getBcontTplList();
    await this.getEntpList();
    await this.getinchList();
    if (this.agentid == 'E0001') {
      this.activeName = '0'
    } else {
      this.activeName = '1'
    }
  },
  methods: {
    //获取短信账号列表
    // async GetCustNoList () {
    //   const list = await getCustNoList();
    //   this.customerListOptions = list;
    //   this.customerListOptions.unshift({
    //     value: "*",
    //     label: "*-所有账号",
    //   });
    // },
    //展开
    toggleAdvanceSearch () {
      this.advanceSearchFlag = !this.advanceSearchFlag
      if (!this.advanceSearchFlag) {
        this.advarceIconClass = 'fa fa-chevron-circle-down'
      } else {
        this.advarceIconClass = 'fa fa-chevron-circle-up'
      }
    },
    //获取变量模板列表
    async getBcontTplList () {
      this.loading = true;
      let params = {};
      // params.custno = this.formModel.custno;
      params.Branch = this.formModel.Branch;
      params.tplno = this.formModel.tplno;
      params.tplnm = this.formModel.tplnm;
      params.inchnl = this.formModel.inchnl;
      params.auditstate = this.formModel.auditstate;
      const res = await getBcontTplList(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data;
        this.totalResult = parseInt(res.totalnum);
      }
      this.loading = false;
    },
    //切换下拉按钮
    async selectPrmtp (command) {
      this.tablePage.currentPage = 1;
      this.formModel.auditstate = command;
      for (let i = 0; i < this.switchList.length; i++) {
        if (command === this.switchList[i].value) {
          // this.radio = this.switchList[i].label;
          this.formModel.auditstate = this.switchList[i].value;
        }
      }
      this.getBcontTplList();
    },
    //新增
    addInfo () {
      this.bconttpldtl.type = "add";
      this.bconttpldtl.dialogVisible = true;
    },
    //启用、停用
    async batchStartOrStop (state) {
      if (this.selectData.length <= 0) {
        this.$message.error("请至少选择一行！");
        return;
      }
      let tplids = "";
      let stat = "";
      for (let i = 0; i < this.selectData.length; i++) {
        tplids += this.selectData[i].id + ",";
        stat += this.selectData[i].state;
      }
      if (stat.split("0").length - 1 > 0 && stat.split("1").length - 1 > 0) {
        this.$message.error("请选择状态相同的记录！");
        return;
      }
      tplids = tplids.substr(0, tplids.length - 1);
      let params = {};
      params.tplids = tplids;
      params.state = state;
      const res = await startorstop(paramsToFormData(params));
      if (res.rspcode !== "00000") {
        // this.$message.error(res.rspmsg);
        return;
      }
      if (state === 0) {
        this.$message.success("启用成功");
      } else {
        this.$message.success("停用成功");
      }
      this.getBcontTplList();
    },
    //审核
    async auditInfo () {
      if (this.selectData.length != 1) {
        this.$message.error("请选择一行！");
        return;
      }
      this.audittpl.id = this.selectData[0].id;
      this.audittpl.dialogVisible = true;
    },
    //内容测试
    testInfo () {
      this.bconttpltest.dialogVisible = true;
    },
    //删除
    async delInfo () {
      if (this.selectData.length <= 0) {
        this.$message.error("请至少选择一行！");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectData.length; i++) {
        ids += this.selectData[i].id + ",";
      }
      ids = ids.substr(0, ids.length - 1);
      this.$confirm(
        "确认要删除这" + this.selectData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          let params = {};
          params.tplids = ids;
          params.state = "2";
          const res = await delInfo(paramsToFormData(params));
          if (res.rspcode == "00000") {
            this.$message.success("删除成功");
            this.getBcontTplList();
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => { });
    },
    //双击事件
    cellDBLClickEvent ({ row }) {
      this.bconttpldtl.type = "update";
      this.bconttpldtl.tplid = row.id;
      this.bconttpldtl.dialogVisible = true;
    },
    //checkbox 选单事件
    selectChangeEvent () {
      this.selectData = this.$refs.XTable.getCheckboxRecords();
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      // await this.getData();
      await this.getBcontTplList();
    },
    // 前往短信账号
    toCust (item) {
      this.$router.push({ name: "短信账号管理", params: { custno: item } });
    },
    /* 获取发送机构 add by zhy 20230629 */
    async getEntpList () {
      this.customerListOptions = await getEntpNoLst();
      this.customerListOptions.unshift({
        value: "*",
        label: "*-所有机构",
      });
    },
    //获取系统渠道 add by zhy 20230707
    getinchList () {
      this.showModel.inChnlListOptions = [{ label: '不限制', value: '*' }]
      getinchList().then(res => {
        let status = ''
        res.data.forEach((item, index) => {
          if (item.state == 1) {
            status = '(已停用)'
          } else {
            status = ''
          }
          item.value = item.inchnl
          item.label = `${item.inchnl}${status} - ${item.inchnlnm}`
        })
        res.data.forEach((item, index) => {
          this.showModel.inChnlListOptions.push(item)
        })
      })
    },
  },
};
</script>

<style scoped>
/deep/ .el-input.is-disabled .el-input__inner {
  color: #000000;
}
/deep/ .el-textarea.is-disabled .el-textarea__inner {
  background-color: #f5f7fa;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}
/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 10px !important;
}
#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
.el-form-item {
  margin-bottom: 2px;
}
.vxe-table .vxe-footer--column.col-red {
  background-color: red;
  color: red;
}
</style>
