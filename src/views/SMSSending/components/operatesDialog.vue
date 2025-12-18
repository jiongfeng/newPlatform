<template>
  <div>
    <el-dialog title="定时明细查询"
               :visible="visible"
               @close="close"
               :close-on-click-modal="false"
               top="5vh">
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送机构:">
              <treeselect :options="datalist"
                          :normalizer="normalizer"
                          size="mini"
                          placeholder="请选择发送机构"
                          noChildrenText="没有数据了"
                          style="font-size: 12px;width: 80%"
                          noOptionsText="没有数据"
                          noResultsText="没有搜索结果"
                          v-model="formModel.branch" />
              <!-- <el-select v-model="formModel.branch"
                         filterable
                         clearable
                         placeholder="请选择"
                         size="small"
                         style="width: 80%">
                <el-option v-for="item in customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select> -->
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发送时间:">
              <el-date-picker v-model="daterange"
                              :clearable="false"
                              :editable="false"
                              type="daterange"
                              value-format="yyyy-MM-dd"
                              size="small"
                              style="width: 80%"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="手机号码:">
              <el-input v-model="formModel.phone"
                        maxlength="11"
                        size="small"
                        style="width: 80%"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <!-- <el-form-item label="产品编号:">
              <el-input placeholder=""
                        style="width:80%"
                        size="small"
                        v-model="formModel.taskno"></el-input>
            </el-form-item> -->
            <el-form-item label="产品编号:">
              <el-select v-model="formModel.taskno"
                         filterable
                         clearable
                         size="small"
                         placeholder="请选择"
                         style="width: 80%">
                <el-option v-for="item in prdtTypeOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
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
                     @click="sendNow(0)">
            启用
          </el-button>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-eye-slash"
                     @click="sendNow(1)">
            停用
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
                   @cell-dblclick="cellDBLClickEvent"
                   @checkbox-change="selectChangeEvent"
                   @checkbox-all="selectChangeEvent"
                   v-loading="sndbatloading">
          <vxe-table-column v-for="(column, index) in mtLists"
                            :key="index"
                            v-bind="column">
            <template v-slot="{ row }"
                      v-if="column.field == '#'">
              <i class="fa fa-server"
                 title="批量明细查询"
                 @click="showBatSmsDtl(row)"
                 style="cursor: pointer;color:#67C23A;"></i>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'branch'">
              <!-- <span style="color:#337ab7;">{{ row.entpno }}</span> -->
              <span v-for="(item,index) in customerListOptions"
                    :key="index">
                <span v-if="item.value === row.branch">{{ item.label }}</span>
              </span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'content'">
              <span style="color:#337ab7;">{{ row.content }}</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'phone'">
              <span style="color:#337ab7;"
                    v-if="row.phone">{{ row.phone }}</span>
              <span v-else>请双击进入详情后查看文件</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'state'">
              <span style="color:black;"
                    v-if="row.state == '0'">未提交</span>
              <span style="color:green;"
                    v-else-if="row.state == '1'">提交成功</span>
              <span style="color:red;"
                    v-else-if="row.state == '2'">提交失败</span>
              <span style="color:red;"
                    v-else-if="row.state == '3'">处理中</span>
              <span style="color:red;"
                    v-else-if="row.state == '9'">已终止</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'cnt'">
              <span>{{ row.sndcnt }}/</span><span style="color:red;">{{ row.ttlcnt }}</span>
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
    <cyclsmsinfo-dialog ref="cyclsmsinfoDialog"
                        :id="ids"
                        :visible.sync="dialogVisible">
    </cyclsmsinfo-dialog>
  </div>
</template>

<script>
import { getCyclList, batchStartOrStop, getPrdtList } from "@/api/smssending.js";
import cyclsmsinfoDialog from "./cyclsmsinfoDialog.vue";
import {
  getCommonEntpNoLst
} from "@/api/commonApi";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";

export default {
  name: "operates-dialog",
  components: { cyclsmsinfoDialog, Treeselect },
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    taskno: {
      type: String,
      default: ''
    },
    bgdate: {
      type: String,
      default: ''
    },
    eddate: {
      type: String,
      default: ''
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.daterange = []
        this.daterange[0] = this.bgdate
        this.daterange[1] = this.eddate
        await this.getPrdtList();
        await this.getData();
      }
    },
  },
  data () {
    return {
      formModel: {
        custno: '',
        phone: '',
        bgdate: '',
        eddate: '',
        branch: null, // 发送机构 add by zhy 20230713
      },
      daterange: [],
      customerListOptions: [],
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      sndbatloading: false,
      mtLists: [
        { type: "checkbox", width: 30 },
        {
          field: 'taskno',
          title: '批次号',
          width: 150,
          align: "center",
        },
        {
          field: 'id',
          title: 'ID',
          sortable: true,
          visible: false,
          width: 60
        },
        // {
        //   field: 'custno',
        //   title: '短信账号',
        //   sortable: false,
        //   width: '120px',
        // },
        {
          field: 'branch',
          title: '发送机构',
          width: 220,
          sortable: false,
        },
        {
          field: 'content',
          title: '短信内容',
          sortable: false,
          'min-width': 150,
        },
        {
          field: 'phone',
          title: '号码或文件',
          sortable: false,
          width: 140
        },
        {
          field: 'rescode',
          title: '返回码',
          sortable: false,
          width: 60
        },
        {
          field: 'state',
          title: '状态',
          width: 80,
          sortable: false,
          formatter: function (value, row, index) {
            if (value.cellValue == '0') {
              return '启用'
            } else {
              return '停用'
            }
          }
        },
        {
          field: 'sndtime',
          title: '发送时间',
          sortable: false,
          width: 150,
        }
      ],
      tableData: [],
      selectData: [],
      dialogVisible: false,
      ids: '',
      prdtTypeOptions: [],
      datalist: [{
        id: '',
        label: '',
        children: []
      }],
      //如果机构下面没有内容的话去除下拉图标以及样式  add by zhy 20231031
      normalizer: (node) => {
        return {
          id: node.entpid,
          label: node.label,
          children: node.children && node.children.length > 0 ? node.children : 0,
        }
        // return {
        //   children: node.children && node.children.length > 0 ? node.children : 0,
        // }
      },
    };
  },
  async mounted () {
    await this.getEntpNo();
    await this.getCommonEntpNoLst();
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    //获取短信账号列表
    // async getCustList () {
    //   await getCustList()
    //     .then(async (res) => {
    //       this.customerListOptions = res.data
    //     })
    // },
    //获取机构列表 add by zhy 20230713
    // 获取机构列表 add by zhy 20230712
    async getCommonEntpNoLst () {
      await getEntpList().then(res => {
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

        for (let i = 0; i < res.data.length; i++) {
          this.customerListOptions.push({
            value: res.data[i].entpid,
            label: `${res.data[i].entpid} - ${res.data[i].entpname}`,
          });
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
      if (this.formModel.branch) params.branch = this.formModel.branch;
      params.bgdate = this.daterange[0]
      params.eddate = this.daterange[1]
      if (this.formModel.phone) params.phone = this.formModel.phone;
      if (this.formModel.taskno) {
        params.taskno = this.formModel.taskno;
      } else {
        params.taskno = this.taskno;
      }
      //搜索
      await getCyclList(params)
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
      this.getData()
    },

    //选中一行
    selectChangeEvent () {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },
    cellDBLClickEvent () {
      this.dialogVisible = true
    },

    //启用
    async sendNow (type) {
      if (!this.selectData.length) {
        this.$message.error('请选择一行!')
      } else if (this.selectData.length > 1) {
        this.$message.error('每次只能操作一条数据!')
      } else {
        let params = {}
        params.taskno = this.selectData[0].taskno
        params.state = type
        await batchStartOrStop(params)
          .then(async (res) => {
            if (res.rspcode == '00000') {
              if (type == '0') {
                this.$message.success('启用成功!')
              } else if (type == '1') {
                this.$message.success('停用成功!')
              }
              this.getData()
            }
          })
      }
    },

    /* 获取产品列表 */
    async getPrdtList () {
      let list = [];
      let params = {};
      params.branch = this.formModel.branch;
      const res = await getPrdtList(params);
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].prdtid,
          label: data[i].prdtid + "-" + data[i].prdtname,
        });
      }
      this.prdtTypeOptions = list;
      return list;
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