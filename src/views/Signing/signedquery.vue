<template>
  <div class="app-container">
    <el-form :model="formModel"
             id="searchform"
             label-width="80px"
             :rules="rules">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="账号:"
                        prop="acctno">
            <el-input style="width: 60%"
                      size="mini"
                      v-model="formModel.acctno"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="手机号码:">
            <div style="display: flex;">
              <el-input style="width: 60%"
                        size="mini"
                        v-model="formModel.telno">
              </el-input>
              <div style="color: red;width: 40%;margin-left: 20px;font-size: 12px;display: flex;align-items: center;"><i class="el-icon-warning"
                   style="margin-right: 3px;"></i>
                <div>手机号码必填</div>
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div>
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
                     @click="upload">
            上传
          </el-button>
          <el-button type="primary"
                     size="mini"
                     @click="cancel">
            解约
          </el-button>
          <el-button type="primary"
                     size="mini"
                     @click="cancelAll">
            全部解约
          </el-button>
          <el-input v-model="searchVal"
                    size="mini"
                    @input="searchEvent"
                    style="
              display: inline-block;
              width: 200px;
              float: right;
              margin-right: 10px;
            ">
            <i slot="prefix"
               class="el-input__icon el-icon-search"></i>
          </el-input>
        </template>
      </vxe-toolbar>
      <vxe-table highlight-hover-row
                 size="mini"
                 :data="tableData"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 :tooltip-config="{ theme: 'light' }"
                 ref="signedTable"
                 :export-config="{}"
                 empty-text="暂无数据"
                 :sort-config="{
          defaultSort: { field: 'signDate', order: 'desc' },
          trigger: 'cell',
          sortMethod: tableSort,
        }"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent"
                 @cell-dblclick="upDate"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'vipFlg'">
            <span>{{ vipFlgFormatter(row.vipFlg) }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'signSts'">
            <span class="green"
                  v-if="row.signSts === '1'"
                  style="color: #1ab394">已签约</span>
            <span class="green"
                  v-else-if="row.signSts === '2'"
                  style="color: #ed5666">未签约</span>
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
                 @page-change="handlePageChange">
      </vxe-pager>
    </div>
    <signedupload-dialog ref="signeduploadDialog"
                         :visible.sync="dialogFormVisible"
                         @successformdata="successformdata" />
    <signedoperator-dialog ref="signedoperatordDialog"
                           :visible.sync="dialogFormVisible2"
                           :dialogId="dialogId"
                           @successformdata="successformdata" />
  </div>
</template>

<script>
import { getSignedInfo, batCancel } from "@/api/signedquery.js";
import signeduploadDialog from "@/views/Signing/components/signedupload";
import signedoperatorDialog from "@/views/Signing/components/signedoperatorDialog";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";

export default {
  name: "signedquery",
  components: { signeduploadDialog, signedoperatorDialog },
  computed: {},
  data () {
    return {
      formModel: {
        acctno: "",
        telno: "",
      },
      searchVal: "",
      tablePage: {
        totalResult: 0,
        currentPage: 1,
        pageSize: 20,
      },
      tableData: [],
      allTableData: [],
      selectData: [],
      loading: false,
      tableColumnList: [
        { type: "checkbox", width: "50px" },
        {
          field: "acctName",
          title: "账户名",
          align: "center",
        },
        {
          field: "acctNo",
          title: "账号",
          align: "center",
        },
        {
          field: "telno",
          title: "手机号码",
          align: "center",
        },
        {
          field: "vipFlg",
          title: "VIP",
          align: "center",
        },
        {
          field: "signChannel",
          title: "签约渠道",
          align: "center",
        },
        {
          field: "telName",
          title: "手机姓名",
          align: "center",
          visible: false,
        },
        {
          field: "custId",
          title: "客户号",
          align: "center",
          visible: false,
        },
        {
          field: "signBranch",
          title: "签约机构",
          align: "center",
          visible: false,
        },
        {
          field: "signSts",
          title: "签约状态",
          align: "center",
          visible: false,
        },
        {
          field: "signDate",
          title: "签约时间",
          align: "center",
          visible: false,
          sortable: true
        },
        {
          field: "icNumber",
          title: "证件号码",
          align: "center",
          visible: false,
        },
      ],
      dialogFormVisible: false,
      dialogFormVisible2: false,
      rules: {
        acctno: [
          {
            pattern: /^[0-9]*$/,
            message: "账号请输入数字",
            trigger: "blur",
          },
        ],
        // telno: [
        //   {
        //     pattern: /^1[0-9]{10}$/,
        //     message: "请输入正确的手机号！",
        //     trigger: "blur",
        //   },
        // ],
      },
      dialogId: {}
    };
  },
  async mounted () { },
  methods: {
    // 获取表格数据
    async getData () {
      this.loading = true;
      this.tableData = []
      let params = {};
      if (this.formModel.acctno) params.acctno = this.formModel.acctno;
      if (this.formModel.telno) {
        params.phone = this.formModel.telno;
      } else {
        this.$message.error("请输入手机号");
        this.loading = false;
        return;
      }
      if (this.formModel.telno) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.telno)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.phone = this.formModel.telno;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      await getSignedInfo(params).then((res) => {
        if (res.rspcode == "00000") {
          this.allTableData = deepClone(res.data);
          this.tableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          // this.tablePage.totalResult = parseInt(res.totalnum);
          this.tablePage.totalResult = res.data.length
          this.selectData = [];
          this.loading = false;
        }
        this.loading = false;
      })
    },
    // 回到第一页搜索
    async getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 上传
    async upload () {
      this.dialogFormVisible = true;
    },
    // 解约
    async cancel () {
      let data = this.selectData;
      let that = this
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }
      this.$confirm("确定解约选择的账号吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(function () {
        // 账号后4位与手机号一起给到后台 add by czd 2020/4/13
        let cancellst = {};
        for (let key = 0; key < data.length; key++) {
          let phone = data[key].telno;
          let acctend = data[key].acctNo.substr(-4, 4);
          cancellst[key] = phone + acctend;
        }
        let params = {}
        let lst = JSON.stringify(cancellst);
        params.lst = lst
        batCancel(paramsToFormData(params)).then(res => {
          if (res.rspcode == "00000") {
            // 显示解约成功、失败 add by czd 2020/4/28
            let failList = "";
            for (let i = 0; i < res.data.fail; i++) {
              if (i + 1 == res.data.fail) {
                failList += res.data.failArr[i].split(",")[0].substr(-4, 4);
              } else {
                failList += res.data.failArr[i].split(",")[0].substr(-4, 4) + ",";
              }
            }
            // 如果res.data.success为undefined，赋值0
            if (res.data.success == undefined) {
              res.data.success = 0;
            }
            that.$message.options = {
              closeButton: false,
              debug: false,
              progressBar: true,
              positionClass: "toast-bottom-right",
              onclick: null,
              showDuration: "1000",
              hideDuration: "1000",
              timeOut: "20000",
              extendedTimeOut: "1000",
              showEasing: "swing",
              hideEasing: "linear",
              showMethod: "fadeIn",
              hideMethod: "fadeOut",
            };
            if (res.data.fail == 1 && res.data.failArr.length == 1) {
              let failMsg = "";
              failMsg = res.data.failArr[0].split(",")[1];
              let messageContent = '解约失败!<br>';
              messageContent += '成功总数 : ' + res.data.success
              messageContent += '&nbsp;&nbsp;&nbsp;失败总数 : 0<br>'
              messageContent += '失败原因：' + failMsg
              that.$message({
                message: messageContent,
                dangerouslyUseHTMLString: true,
                type: "error"
              });
              that.getData()
            } else if (res.data.fail == undefined) {
              let messageContent = '解约处理完成!<br>';
              messageContent += '成功总数 :'
              messageContent += res.data.success
              messageContent += '&nbsp;&nbsp;&nbsp;失败总数 :0'
              that.$message({
                message: messageContent,
                dangerouslyUseHTMLString: true,
                type: "success"
              });
              that.getData()
            } else {
              let messageContent = '解约处理完成!<br>';
              messageContent += '成功总数 :'
              messageContent += res.data.success
              messageContent += '&nbsp;&nbsp;&nbsp;失败总数 :'
              messageContent += res.data.fail + '<br>'
              messageContent += '您尾号：'
              messageContent += failList
              messageContent += '的卡解约失败'
              that.$message({
                message: messageContent,
                dangerouslyUseHTMLString: true,
                type: "success"
              });
              that.getData()
            }
            //TODO 刷新表内容
            //批量文件查询刷新
            //单挑数据查询刷新
          } else {
            that.getData();
            that.$message.error(res.rspcode + "-" + res.rspmsg);
          }
        })
      });
    },
    // 全部解约
    async cancelAll () {
      var newData = []
      let that = this
      newData = this.tableData
      if (newData.length == 0) {
        this.$message.error('表格中没有数据')
        return false;
      }
      this.$confirm('确定解约全部手机号吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(
        function () {
          // 账号后4位与手机号一起给到后台 add by czd 2020/4/13
          var cancellst = {};
          for (var key in newData) {
            let phone = newData[key]['telno'];
            let acctend = newData[key]['acctNo'].substr(-4, 4);
            cancellst[key] = phone + acctend;
          }
          let params = {}
          let lst = JSON.stringify(cancellst);
          params.lst = lst
          batCancel(paramsToFormData(params)).then(res => {
            if (res.rspcode == "00000") {
              // 显示解约成功、失败 add by czd 2020/4/28
              let failList = "";
              for (let i = 0; i < res.data.fail; i++) {
                if (i + 1 == res.data.fail) {
                  failList += res.data.failArr[i].split(",")[0].substr(-4, 4);
                } else {
                  failList += res.data.failArr[i].split(",")[0].substr(-4, 4) + ",";
                }
              }
              // 如果res.data.success为undefined，赋值0
              if (res.data.success == undefined) {
                res.data.success = 0;
              }
              that.$message.options = {
                closeButton: false,
                debug: false,
                progressBar: true,
                positionClass: "toast-bottom-right",
                onclick: null,
                showDuration: "1000",
                hideDuration: "1000",
                timeOut: "20000",
                extendedTimeOut: "1000",
                showEasing: "swing",
                hideEasing: "linear",
                showMethod: "fadeIn",
                hideMethod: "fadeOut",
              };
              if (res.data.fail == 1 && res.data.failArr.length == 1) {
                let failMsg = "";
                failMsg = res.data.failArr[0].split(",")[1];
                let messageContent = '解约失败!<br>';
                messageContent += '成功总数 : ' + res.data.success
                messageContent += '&nbsp;&nbsp;&nbsp;失败总数 : 0<br>'
                messageContent += '失败原因：' + failMsg
                that.$message({
                  message: messageContent,
                  dangerouslyUseHTMLString: true,
                  type: "error"
                });
                that.getData()
              } else if (res.data.fail == undefined) {
                let messageContent = '解约处理完成!<br>';
                messageContent += '成功总数 :'
                messageContent += res.data.success
                messageContent += '&nbsp;&nbsp;&nbsp;失败总数 :0'
                that.$message({
                  message: messageContent,
                  dangerouslyUseHTMLString: true,
                  type: "success"
                });
                that.getData()
              } else {
                let messageContent = '解约处理完成!<br>';
                messageContent += '成功总数 :'
                messageContent += res.data.success
                messageContent += '&nbsp;&nbsp;&nbsp;失败总数 :'
                messageContent += res.data.fail + '<br>'
                messageContent += '您尾号：'
                messageContent += failList
                messageContent += '的卡解约失败'
                that.$message({
                  message: messageContent,
                  dangerouslyUseHTMLString: true,
                  type: "success"
                });
                that.getData()
              }
              //TODO 刷新表内容
              //批量文件查询刷新
              //单挑数据查询刷新
            } else {
              that.$message.error(res.rspcode + "-" + res.rspmsg);
            }
          })
        }
      );
    },
    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(
        this.tableData.slice().sort((a, b) => {
          if (order == "asc") {
            return a[property].localeCompare(b[property]);
          } else {
            return b[property].localeCompare(a[property]);
          }
        })
      );
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        tmpAllData
      ).data;
      return sortedData;
    },
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "acctName",
          "acctNo",
          "telno",
          "vipFlg",
          "signChannel",
          "telName",
          "custId",
          "signBranch",
          "signSts",
          "signDate",
          "icNumber",
        ];
        let filterTableData = this.allTableData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = filterTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          filterTableData
        ).data;
      } else {
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
      this.selectData = [];
    },
    // 页数切换事件
    handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; // 前端分页
      this.searchEvent(this.searchVal, currentPage); // 筛选
      this.selectData = [];
      this.$refs.signedTable.clearCurrentRow();
    },
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = this.$refs.signedTable.getCheckboxRecords();
    },
    // 表单数据处理
    // vipFlg
    vipFlgFormatter (data) {
      if (data === "Y") {
        return "是";
      } else if (data === "N") {
        return "否";
      } else {
        return data;
      }
    },

    //上传成功导入
    successformdata (data) {
      this.searchVal = ''
      this.allTableData = deepClone(data);
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; // 前端分页
      this.tablePage.totalResult = parseInt(data);
    },
    //双击
    upDate ({ row }) {
      this.dialogFormVisible2 = true;
      this.dialogId = row;
    },
  },
};
</script>

<style scoped>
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
