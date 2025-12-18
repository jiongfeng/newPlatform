<template>
  <div>
    <el-dialog title="计费调整流水"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               top="5vh">
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="起始时间:">
              <el-date-picker :clearable="false"
                              :editable="false"
                              placeholder="选择日期时间"
                              style="width: 80%"
                              :value-format="'yyyy-MM-dd HH:mm:ss'"
                              size="small"
                              type="datetime"
                              v-model="formModel.bgtime">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="截止时间:">
              <el-date-picker :editable="false"
                              placeholder="选择日期时间"
                              style="width: 80%"
                              :value-format="'yyyy-MM-dd HH:mm:ss'"
                              type="datetime"
                              size="small"
                              v-model="formModel.edtime">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="调整月份">
              <el-date-picker v-model="formModel.month"
                              type="month"
                              size="small"
                              style="width: 80%"
                              placeholder="请选择日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getDataFirstPage">
            搜索
          </el-button>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-eye"
                     @click="sendNow">
            条件清空
          </el-button>
        </template>
      </vxe-toolbar>
      <div>
        <vxe-table highlight-hover-row
                   size="mini"
                   border
                   row-key
                   show-overflow
                   stripe
                   round
                   auto-resize
                   ref="xTable"
                   row-id="id"
                   max-height="450px"
                   :column-config="{ resizable: true }"
                   :export-config="{}"
                   :tooltip-config="{ theme: 'light' }"
                   empty-text="暂无数据"
                   :data="tableData"
                   v-loading="sndbatloading">
          <vxe-table-column v-for="(column, index) in mtLists"
                            :key="index"
                            v-bind="column">
            <template v-slot="{ row }"
                      v-if="column.field == 'calctype'">
              <span style="color: #67C23A"
                    v-if="row.calctype == 0 ">增加</span>
              <span style="color: #c23a3a"
                    v-else>减少</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'chnlno'">
              <span style="color:#23527c;cursor: pointer;"
                    :title="chnlnoformatter(row.chnlno)">{{ serverchange(row.chnlno) }}</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'status'">
              <span style="color: #67C23A"
                    v-if="row.status == 0 ">调整成功</span>
              <span style="color: #c23a3a"
                    v-else-if="row.status == 1">调整失败</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'remark'">
              <span title='备注'
                    style='cursor:pointer'>
                <i v-if="row.remark"
                   class='green fa fa-server'
                   title="机构明细"
                   @click="operates(row.remark)"></i>
                <div v-else>-</div>
              </span>
            </template>
          </vxe-table-column>
        </vxe-table>
        <vxe-pager v-show="tablePage.totalResult > 0"
                   size="mini"
                   :current-page="tablePage.currentPage"
                   :page-size="tablePage.pageSize"
                   :total="tablePage.totalResult"
                   :layouts="['Sizes', 'Total']"
                   @page-change="handlePageChange"
                   style="float: left">
        </vxe-pager>
        <vxe-pager v-show="tablePage.totalResult > 0"
                   size="mini"
                   :current-page="tablePage.currentPage"
                   :page-size="tablePage.pageSize"
                   :total="tablePage.totalResult"
                   :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                   @page-change="handlePageChange"></vxe-pager>
      </div>
      <template #footer>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>
    <remark-dialog ref="remarkDialog"
                   :visible.sync="entpFormVisible"
                   :remark="remark" />
  </div>
</template>

<script>
import { intfgetLst } from "@/api/statistics.js";
import { paramsToFormData } from "@/utils/tools";
import { getChnlNoLst } from "@/api/commonApi";
import remarkDialog from './remarkDialog.vue';

export default {
  name: "adjustflow-dialog",
  components: { remarkDialog },
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.daterange = []
        this.formModel.bgtime = this.timeformatter(new Date().setDate(new Date().getDate() - 10))
        this.formModel.edtime = this.timeformatter(new Date())
        await this.getData();
        await this.GetChnlNoLst();
      }
    },
  },
  data () {
    return {
      formModel: {
        bgtime: '',
        edtime: '',
        month: ''
      },
      daterange: [],
      customerListOptions: [],
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      sndbatloading: false,
      mtLists: [{
        field: 'uid',
        title: '操作用户',
        align: "center",

      }, {
        field: 'cretime',
        title: '创建时间',
        align: "center",
        width: 200
      }, {
        field: 'month',
        title: '调整月份',
        align: "center",
      }, {
        field: 'calctype',
        title: '调整类型',
        align: "center",
      }, {
        field: 'chnlno',
        title: '通道',
        align: "center",
      }, {
        field: 'count',
        title: '调整数值',
        align: "center",
      }, {
        field: 'status',
        title: '状态',
        align: "center",
        sortable: true,
      }, {
        field: 'errmsg',
        title: '错误信息',
      }, {
        field: 'remark',
        title: '备注',
        align: "center",
      }],
      tableData: [],
      selectData: [],
      dialogVisible: false,
      ids: '',
      prdtTypeOptions: [],
      channelListOptions: [],
      entpFormVisible: false,
      remark: ''
    };
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    timeformatter (time) {
      var date = new Date(time);
      var year = date.getFullYear();
      var month = ("0" + (date.getMonth() + 1)).slice(-2); // 月份从0开始，要加1，并确保两位数格式
      var day = ("0" + date.getDate()).slice(-2);
      var hours = ("0" + date.getHours()).slice(-2);
      var minutes = ("0" + date.getMinutes()).slice(-2);
      var seconds = ("0" + date.getSeconds()).slice(-2);

      var formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      return formattedDate
    },
    monthformatter (time) {
      var date = new Date(time);
      var year = date.getFullYear();
      var month = ("0" + (date.getMonth() + 1)).slice(-2); // 月份从0开始，要加1，并确保两位数格式
      var formattedDate = year + '-' + month;
      return formattedDate
    },
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    // 获取表格数据
    async getData () {
      this.sndbatloading = true;
      //拼查询条件
      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      params.BgDate = this.formModel.bgtime
      params.EdDate = this.formModel.edtime
      params.EdDate = this.formModel.edtime
      if (this.formModel.month) params.month = this.monthformatter(this.formModel.month)
      //搜索
      await intfgetLst(paramsToFormData(params))
        .then(async (res) => {
          if (res.rspcode == "00000") {
            this.tableData = res.data;
            this.tablePage.totalResult = parseInt(res.totalnum);
            this.selectData = []
            this.ids = res.data[0].id
          }
          this.sndbatloading = false;
        })
        .catch((err) => {
          this.sndbatloading = false;
        });
    },

    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },

    //条件清空
    async sendNow () {
      var today = new Date();  // 获取当前时间
      var tenDaysAgo = new Date();  // 创建一个新的日期对象用于存储十天前的时间
      this.formModel.bgtime = this.timeformatter(tenDaysAgo.setDate(today.getDate() - 10))
      this.formModel.edtime = this.timeformatter(new Date())
      this.formModel.month = ''
    },
    //通道格式转换 add by zhy 20230804
    chnlnoformatter (data) {
      for (var i = 0; i < this.channelListOptions.length; i++) {
        if (this.channelListOptions[i].value === data) {
          return this.channelListOptions[i].label
        }
      }
    },
    serverchange (data) {
      for (var i = 0; i < this.channelListOptions.length; i++) {
        if (data == this.channelListOptions[i].value) {
          return this.channelListOptions[i].value + '-' + this.channelListOptions[i].servno;
        }
      }
      return data
    },
    // 获取通道列表 add by zhy 20230712
    async GetChnlNoLst () {
      let list = [];
      const res = await getChnlNoLst();

      if (res.rspcode === "00000") {
        for (let i = 0; i < res.data.length; i++) {
          list.push({
            value: res.data[i].chnlno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname,
            servno: res.data[i].servno
          });
        }
        this.channelListOptions = list;
      }
    },
    operates (row) {
      this.entpFormVisible = true
      this.remark = row
    },
  },
};
</script>

<style scoped>
.el-form-item {
  margin-bottom: 5px !important;
}

>>> .el-dialog {
  width: 60%;
}
</style>