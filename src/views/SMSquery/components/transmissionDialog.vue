<template>
  <div class="app-container">
    <el-dialog title="定时查询"
               :visible="visible"
               @close="close"
               width="50%"
               :close-on-click-modal="false"
               style="margin-top: -10vh">
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="批次号">
              <el-input style="width:100%"
                        size="mini"
                        v-model="formModel.reqno"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="手机号：">
              <el-input style="width:100%"
                        size="mini"
                        v-model="formModel.phone"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="模板编号：">
              <el-input style="width:100%"
                        size="mini"
                        v-model="formModel.tplno"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <vxe-toolbar :custom="{ immediate: true }"
                     export
                     ref="xToolbar"
                     :refresh="{ query: getDataFirstPage }">
          <template v-slot:buttons>
            <el-button style="display: inline-block"
                       type="primary"
                       size="mini"
                       icon="fa fa-search"
                       @click="getDataFirstPage">
              搜索
            </el-button>
          </template>
        </vxe-toolbar>
        <vxe-table highlight-hover-row
                   size="mini"
                   border
                   row-key
                   row-id="id"
                   show-overflow
                   stripe
                   round
                   auto-resize
                   ref="XTable"
                   :export-config="{}"
                   :column-config="{ resizable: true }"
                   :tooltip-config="{ theme: 'light' }"
                   empty-text="暂无数据"
                   :data="tableData"
                   v-loading="loading">
          <vxe-table-column v-for="(column, index) in asmsqueueLists"
                            :key="index"
                            v-bind="column">
            <template v-slot="{ row }"
                      v-if="column.field == 'trxdate'">
              <span>{{ formartDateTimeWithWidth(row.trxdate) }}</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'ttlcnt'">
              <span>{{row.ttlcnt}}/{{ row.ilgcnt }}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'schltime'">
              {{ formataTime(row.schltime) }}
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'status'">
              <span v-if="row.status == '0'">未发送</span>
              <span v-else-if="row.status == '1'"
                    style="color:green">发送成功</span>
              <span v-else-if="row.status == '2'"
                    style="color:red">发送失败</span>
              <span v-else-if="row.status == '3'"
                    style="color:red">处理中</span>
              <span v-else-if="row.status == '9'"
                    style="color:red">已终止</span>
            </template>
          </vxe-table-column>
        </vxe-table>
        <!-- 表格分页器 -->
        <vxe-pager v-show="tablePage.totalResult>0"
                   size="mini"
                   :layouts="['Sizes', 'Total']"
                   :current-page.sync="tablePage.currentPage"
                   :page-size.sync="tablePage.pageSize"
                   :total="tablePage.totalResult"
                   @page-change="handlePageChange"
                   style="float: left">
        </vxe-pager>
        <vxe-pager v-show="tablePage.totalResult > 0"
                   size="mini"
                   :current-page="tablePage.currentPage"
                   :page-size="tablePage.pageSize"
                   :total="tablePage.totalResult"
                   :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                   @page-change="handlePageChange">
        </vxe-pager>
      </el-form>
      <template #footer>
        <el-button @click="close">
          关闭
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { batsmsgetlst } from "@/api/SMSquery";
import { paramsToFormData } from "@/utils/tools";
import { getinchList } from "@/api/commonApi";

export default {
  name: "transmission-dialog",
  props: {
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
        this.formModel = {
          ...this.formModel,
          custno: '',
          phone: '',
          reqno: '',
          tplno: '',
          pageno: 1,
          pagesize: 20
        }
      }
    }
  },
  // components: { asmsDialog },
  data () {
    var that = this;
    return {
      formModel: {
        custno: '',
        phone: '',
        reqno: '',
        tplno: '',
        pageno: 1,
        pagesize: 20
      },
      daterange: [],
      showModel: {
        /* 新增页面中的渠道管理数据 add by fqf 20210419 */
        minChnlListOptions: [],
        advanceSearchFlag: false,
      },
      loading: false,
      tableData: [],
      asmsqueueLists: [
        {
          field: 'reqno',
          title: "批次号",
        }, {
          field: 'phone',
          title: '手机号',
        }, {
          field: 'tplno',
          title: '模板编号',
        }, {
          field: 'content',
          title: '参数',
          width: '80px'
        }, {
          field: 'status',
          title: '状态',
        }, {
          field: 'schltime',
          title: '定时发送时间',
        }, {
          field: 'lasttime',
          title: '最后更新时间',
        }
      ],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      isMouseOver: false,
      loading: false
    }
  },
  async mounted () {
    /* 初始化时间 */
    var dateNow = new Date();
    var date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.edtime = date.year + "-" + (date.month >= 10 ? date.month : "0" + date.month) + "-" + (date.day >= 10 ? date.day : "0" + date.day); // 结束时间
    dateNow.setDate(dateNow.getDate() - 7);
    date = {
      year: dateNow.getFullYear(),
      month: dateNow.getMonth() + 1,
      day: dateNow.getDate(),
    };
    this.formModel.bgtime =
      date.year +
      "-" +
      (date.month >= 10 ? date.month : "0" + date.month) +
      "-" +
      (date.day >= 10 ? date.day : "0" + date.day); // 开始时间
    this.daterange.push(this.formModel.bgtime);
    this.daterange.push(this.formModel.edtime);
    this.getData()
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    async getData () {
      this.loading = true;
      let params = {}
      params.pageno = this.formModel.pageno
      params.pagesize = this.formModel.pagesize
      if (this.formModel.reqno) {
        params.reqno = this.formModel.reqno;
      }
      // if (this.formModel.phone) {
      //   params.phone = this.formModel.phone;
      // }
      if (this.formModel.phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.phone = this.formModel.phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      if (this.formModel.tplno) {
        params.tplno = this.formModel.tplno;
      }
      batsmsgetlst(paramsToFormData(params)).then(res => {
        this.tableData = res.data
        this.tablePage.totalResult = parseInt(res.totalnum);
        this.loading = false;
      })
    },
    // 更多条件操作
    toggleAdvanceSearch () {
      this.showModel.advanceSearchFlag = !this.showModel.advanceSearchFlag;
    },
    //获取系统渠道
    getinchList () {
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
        this.showModel.minChnlListOptions = res.data
      })
    },
    // 时间格式转换
    formartDateTimeWithWidth (data) {
      const formattedDateString = `${data.substr(0, 4)}-${data.substr(4, 2)}-${data.substr(6, 2)}`;
      return formattedDateString;
    },
    //时间转换 add by zhy 20230707
    formataTime (data) {
      // 提取年月日和时分秒
      const year = data.slice(0, 4);
      const month = data.slice(4, 6);
      const day = data.slice(6, 8);
      const time = data.slice(9);
      // 构建转换后的日期字符串
      const formattedDate = `${year}-${month}-${day} ${time.slice(0, 2)}:${time.slice(2, 4)}:${time.slice(4, 6)}`;
      return formattedDate;
    },
  }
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
  font-size: 12px !important;
}
#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
.el-form-item {
  margin-bottom: 2px;
}
</style>
<style>
.app-container .el-dialog__body {
  padding-top: unset;
}
</style>