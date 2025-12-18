<!-- 循环短信 add by zhy 20230626 -->
<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <!-- <el-form-item label="短信账号:">
            <el-select v-model="formModel.custno"
                       filterable
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
          <el-form-item label="发送机构:"
                        class="sendentpno">
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        size="mini"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        style="width: 80%;font-size: 12px;"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.branch" />
            <!-- <el-select v-model="formModel.branch"
                       filterable
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select> -->
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="创建时间:">
            <el-date-picker v-model="daterange"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            value-format="yyyy-MM-dd"
                            size="mini"
                            style="width: 80%"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="手机号码:">
            <el-input v-model="formModel.phone"
                      maxlength="11"
                      size="mini"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-if="showModel.advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="任务号:">
            <el-input placeholder="查询任务号不少于6位"
                      style="width:80%"
                      size="mini"
                      v-model="formModel.taskno"></el-input>
          </el-form-item>

        </el-col>
      </el-row>

    </el-form>
    <vxe-toolbar :custom="{ immediate: true }"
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
                   icon="fa fa-edit"
                   @click="showSndBatSmsDtl">
          详情
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-plus"
                   @click="addbatsms">
          新增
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
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-trash-o"
                   @click="delInfo">
          删除
        </el-button>
        <el-button size="mini"
                   :icon="toggleAdvanceIcon"
                   @click="toggleAdvanceSearch">
          展开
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
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'custno'">
            <span style="color:#337ab7;"></span>
          </template> -->
          <template v-slot="{ row }"
                    v-else-if="column.field == 'content'">
            <span style="color:#337ab7;cursor: pointer;"
                  :title="row.content">{{ row.content }}</span>
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'entpno'">
            <span style="color:#337ab7;">{{ row.entpno }}</span>
          </template> -->
          <template v-slot="{ row }"
                    v-else-if="column.field == 'branch'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  :title="branchchange(row.branch)">{{ row.branch }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'phone'">
            <span style="color:#337ab7;cursor: pointer;"
                  v-if="row.phfile == ''"
                  :title="row.phone">{{ row.phone }}</span>
            <span v-else>请双击进入详情后查看文件</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'state'">
            <span style="color:#1ab394;"
                  v-if="row.state == '0'">启用</span>
            <span style="color:#ed5666;"
                  v-else-if="row.state == '1'">停用</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'cnt'">
            <span>{{ row.sndcnt }}/</span><span style="color:red;">{{ row.ttlcnt }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.title == '操作'">
            <span title='定时明细查询'
                  style='cursor:pointer'><i class='green fa fa-server'
                 @click="operates(column,row)"></i></span>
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
    <operates-dialog ref="addrlstDialog"
                     :visible.sync="dialog1Visible"
                     :taskno="searchform.taskno"
                     :bgdate="searchform.bgdate"
                     :eddate="searchform.eddate"></operates-dialog>
    <smsdetail-dialog ref="addrlstDialog"
                      :visible.sync="dialog2Visible"
                      :taskno="searchform.taskno"></smsdetail-dialog>
  </div>
</template>
<script>
import {
  getSndRcyList,
  batchStartOrStop,
  delRcySms
} from "@/api/smssending.js";
import sndbatsmsdtlDialog from "./components/sndbatsmsdtlDialog";
import qrybatsmsDialog from "./components/qrybatsmsDialog.vue";
import operatesDialog from "./components/operatesDialog.vue";
import smsdetailDialog from "./components/smsdetailDialog.vue";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpList } from "@/api/account";
import { getEntpNo } from "@/api/commonApi";

export default {
  name: "sndrcysms_add",
  components: {
    sndbatsmsdtlDialog,
    qrybatsmsDialog,
    operatesDialog,
    smsdetailDialog,
    Treeselect
  },
  watch: {
    dialog1Visible (newVal, oldVal) {
      if (newVal == false) {
        this.getData()
      }
    }
  },
  computed: {
    // 更多条件的图标
    toggleAdvanceIcon () {
      if (this.showModel.advanceSearchFlag) {
        return "fa fa-chevron-circle-up";
      } else {
        return "fa fa-chevron-circle-down";
      }
    },
    branchchange () {
      const map = new Map();
      this.customerListOptions.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    },
  },
  data () {
    var that = this;
    return {
      formModel: {
        branch: null,
        phone: '',
        taskno: '',
        bgdate: '',
        eddate: '',

      },
      searchform: {
        taskno: '',
        bgdate: '',
        eddate: ''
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
        { type: "checkbox", width: 40 },
        {
          field: 'edit',
          title: '操作',
          align: "center",
          width: 60
        },
        {
          field: 'branch',
          title: '发送机构',
          sortable: false,
          'min-width': 80,
        },
        {
          field: 'content',
          title: '短信内容',
          sortable: false,
          'min-width': 150
        },
        {
          field: 'phone',
          title: '号码或文件',
          sortable: false,
          'min-width': 200
        },
        {
          field: 'taskno',
          title: '任务号',
          sortable: false,
          'min-width': 150
        },
        {
          field: 'state',
          title: '状态',
          sortable: false,
          'min-width': 60,
          formatter (value, row, index) {
            if (value.cellValue == '0') {
              return '启用'
            } else {
              return '停用'
            }
          }
        },
        {
          field: 'cnt',
          title: "次数",
          'min-width': 60
        },
        {
          field: 'phcnt',
          title: '号码数',
          'min-width': 70
        },
        {
          field: 'frcyl',
          title: '周期',
          'min-width': 90,
          sortable: false,
          formatter (value, row, index) {
            if (value.cellValue === "Y") {
              return '年';
            }
            if (value.cellValue === "M") {
              return '月';
            }
            if (value.cellValue === "N") {
              return '月末';
            }
            if (value.cellValue === "W") {
              return '周';
            }
            if (value.cellValue === "D") {
              return '天';
            } else {
              return '';
            }
          }
        },
        {
          field: 'rcylbg',
          title: '开始时间',
          sortable: true,
          visible: false,
          'min-width': 100
        },
        {
          field: 'rcyled',
          title: '结束时间',
          sortable: true,
          visible: false,
          'min-width': 100
        },
        {
          field: 'lasttime',
          title: '最后更新时间',
          sortable: false,
          'min-width': 200
        }
      ],
      tableData: [],
      selectData: [],
      dialog1Visible: false,
      dialog2Visible: false,
      showModel: {
        advanceSearchFlag: false,
        advarceIconClass: 'fa fa-chevron-circle-down'
      },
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
      falseShow: false
    };
  },
  async mounted () {
    // /* 初始化时间 */
    // var dateNow = new Date();
    // dateNow.setFullYear(new Date().getFullYear() + 1);
    // this.formModel.rcylbg = new Date().format("Y-m-d");
    // this.formModel.rcyled = dateNow.format("Y-m-d");
    var dateNow = new Date();
    dateNow.setMonth(dateNow.getMonth() - 1);  // 获取一个月前的时间
    this.formModel.rcylbg = dateNow.toISOString().split('T')[0];
    this.formModel.rcyled = new Date().toISOString().split('T')[0];
    /*清空daterange数组    note by zhl*/
    this.daterange = [];
    this.daterange[0] = this.formModel.rcylbg
    this.daterange[1] = this.formModel.rcyled
    // this.getCustList()
    await this.getEntpNo()
    await this.getCommonEntpNoLst()
    await this.getData()
  },
  methods: {
    // 获取表格数据
    async getData () {
      this.sndbatloading = true;

      //拼查询条件
      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      if (this.formModel.branch) params.branch = this.formModel.branch;
      params.bgdate = this.daterange[0];
      params.eddate = this.daterange[1];
      if (this.formModel.phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.phone = this.formModel.phone;
        } else {
          this.$message.error('请输入正确的手机号码')
          this.sndbatloading = false;
          return false;
        }
      }
      if (this.formModel.taskno) params.taskno = this.formModel.taskno;
      //搜索
      await getSndRcyList(params)
        .then(async (res) => {
          if (res.rspcode == "00000") {
            this.tableData = res.data;
            this.tablePage.totalResult = parseInt(res.totalnum);
            this.selectData = []
          }
          this.sndbatloading = false;
        })
        .catch((err) => {
          this.sndbatloading = false;
        });
    },
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },

    //获取短信账号列表
    // async getCustList () {
    //   await getCustList()
    //     .then(async (res) => {
    //       for (let i = 0; i < res.data.length; i++) {
    //         this.customerListOptions.push({
    //           value: res.data[i].custno,
    //           label: `${res.data[i].custno} - ${res.data[i].custname}`,
    //         });
    //       }
    //     })
    // },

    // 获取机构列表 add by zhy 20230712
    async getCommonEntpNoLst () {
      await getEntpList().then(res => {
        const matchingItems = []
        this.customerListOptions = res.data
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

    //选中一行
    selectChangeEvent () {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },

    //双击表格
    cellDBLClickEvent ({ row }) {
      this.searchform.taskno = row.taskno
      this.searchform.bgdate = this.getCurrentDate()
      this.searchform.eddate = this.getOneYearLaterDate(this.searchform.bgdate);
      this.dialog2Visible = true
    },

    //删除
    async delInfo () {
      if (!this.selectData.length) {
        this.$message.error('请选择一行!')
      } else if (this.selectData.length > 1) {
        this.$message.error('每次只能操作一条数据!')
      } else {
        this.$confirm("确认要删除这一条记录吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(async () => {
            let params = {}
            params.taskno = this.selectData[0].taskno
            params.state = 2
            await delRcySms(params)
              .then(async (res) => {
                this.$message.success('删除成功!')
                this.getData()
              })
          })
          .catch(() => {
            this.$message.info("已取消删除");
          });
      }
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
    //详情
    showSndBatSmsDtl () {
      /* 显示模态框 */
      if (this.selectData.length !== 1) {
        this.$message.error("请选择一行！");
        return;
      } else {
        this.searchform.taskno = this.selectData[0].taskno
        this.searchform.bgdate = this.getCurrentDate()
        this.searchform.eddate = this.getOneYearLaterDate(this.searchform.bgdate);
        this.dialog2Visible = true
      }
    },
    //新增
    addbatsms () {
      this.$router.push({ path: "/sndrcysms_detail", query: { taskno: '0' } });
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.getData()
    },
    //操作
    operates (e, row) {
      this.searchform.taskno = row.taskno
      this.searchform.bgdate = row.rcylbg
      this.searchform.eddate = row.rcyled
      // this.searchform.bgdate = this.getCurrentDate()
      // this.searchform.eddate = this.getOneYearLaterDate(this.searchform.bgdate);
      this.dialog1Visible = true
    },
    getCurrentDate () {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    getOneYearLaterDate (date) {
      const [year, month, day] = date.split('-').map(Number);
      const newDate = new Date(year + 1, month - 1, day);
      const newYear = newDate.getFullYear();
      const newMonth = String(newDate.getMonth() + 1).padStart(2, '0');
      const newDay = String(newDate.getDate()).padStart(2, '0');
      return `${newYear}-${newMonth}-${newDay}`;
    },
    // 更多条件操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
  },
};
</script>

<style scoped>
/* 控制搜索条件选框 */
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}

.el-form-item {
  margin-bottom: 2px;
}
.green {
  color: #1ab394;
}
</style>
<style>
.sendentpno .vue-treeselect__control {
  height: 26px;
  line-height: 26px;
  margin-top: 4px;
}
.sendentpno .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 28px;
}
</style>
