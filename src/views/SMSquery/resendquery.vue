<!-- 重发短信查询 add by zhy 20230806 -->
<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="90px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="手机号码：">
            <el-input v-model="formModel.phone"
                      placeholder="请输入手机号码"
                      size="mini"
                      style="width: 70%"></el-input>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="6">
          <el-form-item label="开始日期：">
            <el-date-picker v-model="formModel.bgtime"
                            type="date"
                            size="mini"
                            style="width: 80%;"
                            placeholder="选择日期"
                            :editable="false"
                            :clearable="false">
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="结束日期：">
            <el-date-picker v-model="formModel.edtime"
                            type="date"
                            size="mini"
                            style="width: 80%;"
                            placeholder="选择日期"
                            :editable="false"
                            :clearable="false">
            </el-date-picker>
          </el-form-item>
        </el-col> -->
        <el-col :span="8">
          <el-form-item label="提交日期：">
            <el-date-picker v-model="daterange"
                            size="mini"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            style="width: 70%"
                            :picker-options="showModel.pickerOptions"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="交易渠道：">
            <el-select v-model="formModel.InChnl"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 70%">
              <el-option v-for="item in inChnlListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <vxe-toolbar :custom="{ immediate: true }"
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
          <el-button style="display: inline-block"
                     type="primary"
                     size="mini"
                     icon="fa fa-edit"
                     @click="delInfo">
            清空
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
                 ref="mtqueryTable"
                 :export-config="{}"
                 :column-config="{ resizable: true }"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in moLists"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'State'">
            <span style="color: #67C23A"
                  v-if="row.State == '0'">提交成功</span>
            <span style="color: #F56C6C"
                  v-else-if="row.State == '1'">未提交</span>
            <span style="color: #F56C6C"
                  v-else-if="row.State == '2'">提交失败</span>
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
                 @page-change="handlePageChange"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"></vxe-pager>
    </el-form>
  </div>
</template>

<script>
import { getinchList } from "@/api/commonApi";
import { resendGetlst } from "@/api/SMSquery";
import { paramsToFormData } from "@/utils/tools";
import { getLst } from "@/api/basicSetting"

export default {
  name: "resendquery",
  components: {},
  data () {
    let that = this;
    return {
      formModel: {
        InChnl: "",
        bgtime: "",
        edtime: "",
        phone: "",
        msgid: "",
      },
      showModel: {
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
            // return time.getTime() > Date.now() || time.getTime() < new Date().setDate(new Date().getDate() - 7)
          },
        },
        advanceSearchFlag: false,
      },
      daterange: [new Date(), new Date()],
      tableData: [],
      loading: false,
      moLists: [
        { field: "Id", title: "序号", visible: true, width: '10%' },
        { field: 'OMsgId', title: '原来的短信标识', visible: false, width: '10%' },
        { field: 'MsgId', title: '重发的短信标识', visible: false, width: '10%' },
        { field: "Phone", title: "短信重发号码", visible: true },
        { field: "RSndTime", title: "交易日期", visible: true, width: '10%' },
        { field: "Content", title: "重发内容", visible: true, width: '20%' },
        { field: "RSndCnt", title: "重发次数", visible: true },
        {
          field: "InChnl", title: "交易渠道", visible: true, formatter: function (row) {
            if (row.cellValue == row.row.InChnl) {
              return row.cellValue
            }
          }
        },
        { field: "State", title: "重发提交状态", visible: true, }
      ],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      inChnlListOptions: [],
      verify_MobileList: {//后端返回接入号码正则校验 add by hbj 20201023
        verify_MobileAndIot: ''
      }
    };
  },
  async mounted () {

    await this.delInfo()
    await this.getlst()
    await this.getinchList()
    await this.getVerifyMobileList()
  },
  methods: {
    //回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getlst();
    },
    //获取列表
    async getlst () {
      let params = {}
      params.TrxCode = 'qryResndIntfJnl';
      params.PageNo = this.tablePage.currentPage;
      params.PageSize = this.tablePage.pageSize;
      const bgYear = this.daterange[0].getFullYear();
      const bgMonth = String(this.daterange[0].getMonth() + 1).padStart(2, "0");
      const bgDay = String(this.daterange[0].getDate()).padStart(2, "0");
      const edYear = this.daterange[1].getFullYear();
      const edMonth = String(this.daterange[1].getMonth() + 1).padStart(2, "0");
      const edDay = String(this.daterange[1].getDate()).padStart(2, "0");
      params.BgDate = `${bgYear}${bgMonth}${bgDay}`;
      params.EdDate = `${edYear}${edMonth}${edDay}`;
      // if (this.formModel.phone) {
      //   // 对搜索条件中的手机号进行简单验证 add by czd 2020/4/22
      //   var mobileList = this.formModel.phone.match(this.verify_MobileList.verify_MobileAndIot);
      //   if (mobileList == null) {
      //     this.$message.error("请输入正确的手机号！");
      //     return false;
      //   } else {
      //     params.Phone = this.formModel.phone;
      //   }
      // }

      if (this.formModel.phone) {
        const phonePattern = /^1[3456789]\d{9}$/; // 定义手机号正则表达式
        if (phonePattern.test(this.formModel.phone)) { // 使用 test() 方法判断手机号是否符合正则表达式
          params.Phone = this.formModel.phone;
        } else {
          this.$message.error('请输入正确的手机号！')
          this.loading = false;
          return false;
        }
      }
      if (this.formModel.InChnl) params.InChnl = this.formModel.InChnl
      this.loading = true
      await resendGetlst(paramsToFormData(params)).then(res => {
        res.Ds1.forEach(element => {
          if (element.RSndTime) {
            const originalTime = element.RSndTime;
            const year = originalTime.slice(0, 4);
            const month = originalTime.slice(4, 6);
            const day = originalTime.slice(6, 8);
            const hours = originalTime.slice(9, 11);
            const minutes = originalTime.slice(11, 13);
            const seconds = originalTime.slice(13, 15);
            element.RSndTime = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
          }
        });
        this.tableData = res.Ds1
        this.loading = false
        this.tablePage.totalResult = parseInt(res.TtlCnt)
      })
    },
    // 清空操作
    delInfo () {
      this.formModel.phone = '';
      this.formModel.InChnl = '';
      const endDate = new Date(); // 当前日期
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - 10); // 将开始日期设置为十天前
      this.daterange = [startDate, endDate]; // 更新日期范围
    },
    // 获取系统渠道 add by zhy 20230806
    getinchList () {
      getinchList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = `${item.inchnl} - ${item.inchnlnm}`
        })
        this.inChnlListOptions = res.data
      })
    },
    //切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getlst();
    },
    /* 获取后端手机号码段归属正则 add by hbj 20201023 */
    getVerifyMobileList () {
      getLst().then(res => {
        var data = res.data;
        var allreg = '';
        for (var i = 0; i < data.length; i++) {
          // 组合成手机格式验证的正则表达式
          if (data[i].telecom !== 'all') {
            if (allreg != '') {
              allreg += '|' + "(" + data[i].phoneset + ")";
            } else {
              allreg += "(" + data[i].phoneset + ")";
            }
          }
        }
        this.verify_MobileList.verify_MobileAndIot = new RegExp("\\b\\+?" + allreg + "\\b", "g");
      })
    },
  }
}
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
