<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="短信账号：">
            <el-select v-model="formModel.custno"
                       size="mini"
                       placeholder="请选择"
                       style="width: 80%"
                       clearable>
              <el-option v-for="item in selectOption.customerTimeListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="日期："
                        prop="times">
            <el-date-picker v-model="daterange"
                            size="mini"
                            type="daterange"
                            :clearable="false"
                            range-separator="至"
                            start-placeholder="开始日期"
                            end-placeholder="结束日期"
                            :picker-options="showModel.pickerOptions"
                            style="width: 80%"></el-date-picker>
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
                     @click="searchChange()">
            搜索
          </el-button>
        </template>
      </vxe-toolbar>

      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 row-id="uid"
                 ref="XTable"
                 max-height="450px"
                 :export-config="{}"
                 :sort-config="{
          defaultSort: { field: 'msgdate', order: 'asc' },
          trigger: 'cell',
        }"
                 :column-config="{ resizable: true }"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 :show-footer="tableData.length > 0 ? true : false"
                 :footer-method="footerMethod"
                 align="center">
        <vxe-column field="msgdate"
                    title="日期"
                    min-width="80px"
                    sortable>
          <template v-slot="{ row }">
            <div v-if="row.msgdate == '*'"
                 style="padding-top: 8px">
              总数汇总
            </div>
            <div v-if="row.msgdate">
              <div v-if="
                  formModel.edtime - formModel.bgtime > 0 &&
                  formModel.custno == ''
                ">
                <p>*</p>
              </div>
              <div v-else-if="row.msgdate == '*'">
                <p>*</p>
              </div>
              <div v-else>
                <p>
                  {{
                  row.msgdate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3")
                  }}
                </p>
              </div>
            </div>
            <div v-else>
              <p>*</p>
            </div>
          </template>
        </vxe-column>

        <vxe-column field="custno"
                    title="账号"
                    min-width="80px">
          <template v-slot="{ row }">
            <div v-html="custnoFormatter(row, row.custno)"></div>
          </template>
        </vxe-column>
        <vxe-colgroup title="机构请求到平台">
          <vxe-column field="reqcnt"
                      title="请求"
                      min-width="70px"></vxe-column>
          <vxe-column field="reqfee"
                      title="计费"
                      min-width="70px"></vxe-column>
          <vxe-column field="reqsucc"
                      title="成功"
                      min-width="70px"></vxe-column>
          <vxe-column field="reqfail"
                      title="失败"
                      min-width="70px">
            <template v-slot="{ row }">
              <span v-if="row.reqfail">
                <span v-if="row.reqfail != '0'">
                  <span style="color: red">{{
                    row.rjctcnt + "/" + row.reqfail
                  }}</span>
                </span>
                <span v-else-if="row.rjctcnt == '0' && row.reqfail == '0'">
                  {{ 0 }}
                </span>
                <span v-else>
                  {{ "" + row.rjctcnt + "/" + row.reqfail }}
                </span>
              </span>
            </template>
          </vxe-column>
        </vxe-colgroup>
        <vxe-colgroup title="平台拦截">
          <vxe-column field="blckcnt"
                      title="拦截总数"
                      min-width="70px"></vxe-column>
          <vxe-column field="blst"
                      title="黑名单"
                      min-width="70px"></vxe-column>
          <vxe-column field="bkey"
                      title="关键字"
                      min-width="70px"></vxe-column>
          <vxe-column field="bfrqn"
                      title="频次"
                      min-width="70px"></vxe-column>
          <vxe-column field="boths"
                      title="其他"
                      min-width="70px"></vxe-column>
        </vxe-colgroup>
        <vxe-colgroup title="平台提交到运营商">
          <vxe-column field="sndcnt"
                      title="提交"
                      min-width="70px"></vxe-column>
          <vxe-column field="rptsucc"
                      title="成功"
                      min-width="70px"></vxe-column>
          <vxe-column field="rptfail"
                      title="失败"
                      min-width="70px"></vxe-column>
          <vxe-column field="rptunk"
                      title="未知"
                      min-width="70px">
            <template v-slot="{ row }">
              <span v-if="row.rptunk != '0'">
                <span style="color: red">{{ row.rptunk }}</span>
              </span>
              <span v-else>{{ row.rptunk }}</span>
            </template>
          </vxe-column>
        </vxe-colgroup>
        <vxe-colgroup title="平台转发到机构">
          <vxe-column field="rdsttl"
                      title="转发总数"
                      min-width="70px"></vxe-column>
          <vxe-column field="rdscnt"
                      title="已转发"
                      min-width="70px"></vxe-column>
          <vxe-column field="rdssucc0"
                      title="(DELIVRD+0)"
                      min-width="100px"></vxe-column>
          <vxe-column field="rdssucc1"
                      title="其他状态"
                      min-width="70px"></vxe-column>
          <vxe-column field="rdsfail"
                      title="转发失败"
                      min-width="70px">
          </vxe-column>
        </vxe-colgroup>
        <vxe-colgroup>
          <template slot="header">
            机构侧（
            <span style="color: #58b7ff">平台侧</span>
            ）显示
          </template>
          <vxe-column field="custrpt"
                      title="状态"
                      min-width="70px">
            <template v-slot="{ row }">
              <div v-html="fomatterCustrpt(row.custrpt, row)"></div>
            </template>
          </vxe-column>
          <vxe-column field="custsucc"
                      title="成功"
                      min-width="70px">
            <template v-slot="{ row }">
              <span v-if="row.custsucc == '0'">
                {{ row.custsucc }}
              </span>
              <span v-else>
                <span v-if="formModel.custno == '*'">{{ row.custsucc }}</span>
                <span v-else>
                  <span v-if="row.reqfee == 0">{{ row.custsucc }}</span>
                  <span v-else-if="row.custsucc / parseInt(row.reqfee) >= 0.99">
                    <span>
                      {{ row.custsucc }}
                      (<span style="color: green">{{
                        ((row.custsucc / parseInt(row.reqfee)) * 100).toFixed(
                          2
                        ) + "%"
                      }}</span>)
                    </span>
                  </span>
                  <span v-else-if="row.custsucc / parseInt(row.reqfee) >= 0.9">
                    <span>
                      {{ row.custsucc }}
                      (<span style="color: yellow">{{
                        ((row.custsucc / parseInt(row.reqfee)) * 100).toFixed(
                          2
                        ) + "%"
                      }}</span>)
                    </span>
                  </span>
                  <span v-else>
                    <span>
                      {{ row.custsucc }}
                      (<span style="color: red">{{
                        ((row.custsucc / parseInt(row.reqfee)) * 100).toFixed(
                          2
                        ) + "%"
                      }}</span>)
                    </span>
                  </span>
                </span>
              </span>
            </template>
          </vxe-column>
          <vxe-column field="custfail"
                      title="失败"
                      min-width="70px">
            <template v-slot="{ row }">
              <span v-if="row.custno == undefined">
                <span v-if="row.custfail == '0'">{{ row.custfail }}</span>
                <span v-else>
                  <span style="color: red">{{ row.custfail }}</span>
                </span>
              </span>
              <span v-else>
                <span v-if="row.custfail == '0'">{{ row.custfail }}</span>
                <span v-else>
                  <span v-if="formModel.custno == '*'">
                    <span style="color: red">{{ row.custfail }}</span>
                  </span>
                  <span v-else>
                    <span v-if="row.reqfee == 0">
                      <span style="color: red">{{ row.custfail }}</span>
                    </span>
                    <span v-else>
                      <span>
                        {{ row.custfail }}
                        (<span style="color: red">{{
                          ((row.custfail / parseInt(row.reqfee)) * 100).toFixed(
                            2
                          ) + "%"
                        }}</span>)
                      </span>
                    </span>
                  </span>
                </span>
              </span>
            </template>
          </vxe-column>
        </vxe-colgroup>
      </vxe-table>
    </el-form>
    <!-- 表格分页器 -->
    <vxe-pager v-show="totalResult > 0"
               size="mini"
               :current-page="tablePage.currentPage"
               :page-size="tablePage.pageSize"
               :total="totalResult"
               :layouts="['Sizes', 'Total']"
               @page-change="handlePageChange"
               style="float: left">
    </vxe-pager>
    <vxe-pager v-show="totalResult > 0"
               size="mini"
               background
               :current-page="tablePage.currentPage"
               :page-size="tablePage.pageSize"
               :total="totalResult"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
               @page-change="handlePageChange"></vxe-pager>
  </div>
</template>

<script>
import { dataRtCustLst, getbrtsts, stsstatdailyGetlist } from "@/api/SMSquery";
import { getSysPrmLst } from "@/api/basicSetting";
import { getCustNoList } from "@/utils/commonRequests";
import { deepClone, paging } from "@/utils";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "stsbusinessquery",
  components: {},
  data () {
    return {
      selectData: [],
      tableData: [],
      allTableData: [],
      formModel: {
        custno: "",
        bgtime: "",
        edtime: "",
      },
      rules: {
        times: [{ required: true, message: "请选择时间！" }],
      },
      selectOption: {
        customerTimeListOptions: [],
      },
      daterange: [new Date(), new Date()],
      customerListOptions: [],
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 100, // 一页显示几条
      },
      showModel: {
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now()
          },
        },
      },
      totalResult: 0,
      toggleCnts: [], // 每个toggle使用了多少次 add by sys 20210531
      statCtgyList: [], // 状态报告类型列表 add by sys 20210531
      pageStatCtgyList: [], // 当页状态报告类型列表 add by sys 20210602
      ctgyOptions: [], // 类别内容从ctgyOptions获取 add by sys 20210602
    };
  },
  mounted () {
    this.getCtgyOptions();
    this.GetCustNoList();
    this.getTable();
    this.formModel.bgtime = new Date(this.daterange[0]).format("Ymd");
    this.formModel.edtime = new Date(this.daterange[1]).format("Ymd");
    this.GataRtCustLst();
  },
  methods: {
    // 账号显示
    custnoFormatter (row, data) {
      // 根据条件显示 add by czd 2020/6/2
      if (data) {
        if (data == "*") {
          if (row.msgdate != "*") {
            return "*";
          } else {
            return "";
          }
        }
      } else if (data == "") {
        //''数据的情况
        return "无";
      } else {
        return "*";
      }
      for (let i = 0; i < this.customerListOptions.length; i++) {
        if (this.customerListOptions[i].value === data) {
          return (
            "<a title='" +
            this.customerListOptions[i].label +
            "' style='color: #337ab7;display:inline-block;white-space:nowrap;" +
            "'>" +
            this.customerListOptions[i].value +
            "</a>"
          );
        }
      }
      return data;
    },
    /* fomatter 机构请求到平台 状态数显示 add by sys 20200622 */
    // 添加状态类型弹框 add by sys 20210602
    fomatterCustrpt (data, row, index) {
      var that = this;
      // 1、初始化数据
      var resData = "";
      if (row.msgdate == "*") {
        index = "sum";
      } else if (row.msgdate == "当页汇总") {
        index = "sumPage";
      }

      // 2、拼单元格上显示的内容
      if (row.rdsttl == "0") {
        var dataSpan = '<span style="color: #58B7FF;">' + data + "</span>";
      } else {
        var dataSpan = "" + data;
      }
      if (row.custno == undefined || data == "0") {
        resData = dataSpan;
      } else {
        if (this.formModel.custno == "*") {
          resData = dataSpan;
        } else {
          // 分母为0 不显示百分比 add by sys 20201622
          if (row.reqfee == 0) {
            resData = dataSpan;
          } else if (data / parseInt(row.reqfee) >= 0.99) {
            resData =
              dataSpan +
              "(<span style='color:green'>" +
              ((data / parseInt(row.reqfee)) * 100).toFixed(2) +
              "%</span>)";
          } else if (data / parseInt(row.reqfee) >= 0.9) {
            resData =
              dataSpan +
              "(<span style='color:yellow'>" +
              ((data / parseInt(row.reqfee)) * 100).toFixed(2) +
              "%</span>)";
          } else {
            resData =
              dataSpan +
              "(<span style='color:red'>" +
              ((data / parseInt(row.reqfee)) * 100).toFixed(2) +
              "%</span>)";
          }
        }
      }

      // 3、拼点击后的弹框 状态报告类型弹框
      this.toggleCnts[index] = 0; // 弹框的点击次数 初始化为0
      var contentStr = ""; // 弹框内容的字符串
      var tmpList = []; // 按照状态类型分类的数组

      // 3.1 筛选单元格需要的数据

      // 3.1.1 筛选日期
      var msgdate = "";
      if (
        row.msgdate &&
        this.daterange[1].format("Ymd") - this.daterange[0].format("Ymd") > 0 &&
        this.formModel.custno == ""
      ) {
        // *
        msgdate = "";
      } else if (row.msgdate == "*") {
        msgdate = "";
      } else if (row.msgdate) {
        // 有时间
        msgdate = row.msgdate;
      } else {
        // *
        msgdate = "";
      }

      // 3.1.2 筛选短信账号
      var custno = "";
      if (row.custno == "*") {
        custno = "";
      } else if (row.custno) {
        custno = row.custno;
      } else if (row.custno == "") {
        custno = "无";
      } else {
        custno = "";
      }

      // 3.1.3 筛选
      let statCtgyList = this.statCtgyList.slice();

      // 有短信账号筛选为“无”时
      if (this.formModel.custno == "无") {
        statCtgyList = statCtgyList.filter(function (value) {
          return value.CustNo == "";
        });
      }
      if (row.msgdate == "*") {
        // 不筛选
      } else if (row.msgdate == "当页汇总") {
        statCtgyList = this.pageStatCtgyList.slice(); // 把当页的每个筛选好的数据取出来
      } else {
        statCtgyList = statCtgyList
          .filter(function (value) {
            if (msgdate) {
              return value.TrxDate == msgdate;
            } else {
              return true;
            }
          })
          .filter(function (value) {
            if (custno) {
              if (custno == "无") {
                return value.CustNo == "";
              } else {
                return value.CustNo == custno;
              }
            } else {
              return true;
            }
          });
        // You may have an infinite update loop in a component render function.
        // this.pageStatCtgyList = this.pageStatCtgyList.concat(statCtgyList); // 把当页的每个筛选好的数据存起来
      }

      // 3.2 汇总数据
      for (var i = 0; i < statCtgyList.length; i++) {
        var ctgy = statCtgyList[i].Ctgy;
        if (!tmpList[ctgy]) {
          tmpList[ctgy] = JSON.parse(JSON.stringify(statCtgyList[i])); // 深拷贝
        } else {
          tmpList[ctgy].Cnt += statCtgyList[i].Cnt;
        }
        return;
      }

      // 3.3 拼弹框内容的字符串
      for (var i in tmpList) {
        var ctgyStr = "";
        for (var j = 0; j < this.ctgyOptions.length; j++) {
          if (this.ctgyOptions[j].value == tmpList[i].Ctgy) {
            ctgyStr = this.ctgyOptions[j].label;
          }
        }
        if (!ctgyStr) ctgyStr = "未知";
        contentStr += "" + ctgyStr + "：" + tmpList[i].Cnt + "<br />";
        return;
      }

      // 4、输出单元格内容
      return (
        '<a href="javascript:void(0);" id="custRpt' +
        index +
        '" data-html="true" data-toggle="popover" data-placement="auto left" data-content="' +
        contentStr +
        '">' +
        resData +
        "</a>"
      );
    },
    footerMethod ({ columns, data }) {
      return [
        columns.map((column, columnIndex) => {
          if (columnIndex === 0) {
            return "当页汇总";
          }
          if (data.msgdate != '*') {
            if (
              ["reqcnt", "reqfee", "reqsucc", "reqfail", "blckcnt", "blst", "bkey", "bfrqn", "boths", "sndcnt", "rptsucc", "rptfail", "rptunk", "rdsttl", "rdscnt", "rdssucc0", "rdssucc1", "rdsfail", "custrpt", "custsucc", "custfail"].includes(
                column.property
              )
            ) {
              return this.handleSum(data, column.property);
            }
          }

        }),
      ];
    },
    handleSum (list, field) {
      var total = 0;
      for (var index = 0; index < list.length; index++) {
        if (list[index].msgdate != '*') {
          total += Number(list[index][field] || 0);
        }
      }
      return total;
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getTable();
    },
    searchChange () {
      this.getTable("sousuo");
    },
    // 回到第一页搜索
    async getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getTable();
    },
    // 获取状态报告类型列表 add by sys 20210531
    async getQryStsStatDaily () {
      let params = {};
      params.TrxCode = "qryStsStatDaily";
      params.PageNo = 1;
      params.PageSize = 99999;
      params.BgDate = this.daterange[0].format("Ymd");
      params.EdDate = this.daterange[1].format("Ymd");

      if (
        this.formModel.custno != "*" &&
        this.formModel.custno != "" &&
        this.formModel.custno != "无"
      ) {
        params.CustNo = this.formModel.custno;
      }
      const res = await stsstatdailyGetlist(paramsToFormData(params));
      if (res.rspcode == "00000") {
        this.statCtgyList = res.Ds1;
        // Cnt参数转换成数字类型
        for (var i = 0; i < this.statCtgyList.length; i++) {
          this.statCtgyList[i].Cnt = parseInt(this.statCtgyList[i].Cnt);
        }
      }
      // else {
      //   this.$message.error(res.rspcode + "-" + res.rspmsg);
      // }
    },

    // 获取表格数据
    async getTable (flag) {
      await this.getQryStsStatDaily();
      if (this.formModel.bgtime == "0" || this.formModel.edtime == "0") {
        this.$message.error("请选择日期！");
        return;
      }
      let that = this;
      // 拼查询条件
      let params = {};
      if (flag == "sousuo") {
        this.tablePage.currentPage = 1;
        this.tablePage.pageSize = 100;
      }
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;

      params.bgtime = new Date(this.daterange[0]).format("Ymd");
      params.edtime = new Date(this.daterange[1]).format("Ymd");
      this.formModel.bgtime = params.bgtime;
      this.formModel.edtime = params.edtime;
      if (that.formModel.custno) {
        params.CustNo = that.formModel.custno;
      }
      const res = await getbrtsts(params).then(async (res) => {
        if (res.rspcode == "00000") {
          if (res.data.length <= 1) {
            this.tableData = [];
          } else {
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.totalResult = parseInt(res.totalnum);
            this.selectData = [];
            this.GataRtCustLst();
            // this.$refs.xTable.clearCurrentRow();
          }
        }
      });
    },

    // 获取短信账号
    async GataRtCustLst () {
      let timestamp = new Date().getTime();
      const formData = new FormData();
      formData.append("CustNo", "all");
      formData.append("timestamp", timestamp);
      formData.append("bgtime", this.formModel.bgtime);
      formData.append("edtime", this.formModel.edtime);
      const res = await dataRtCustLst(formData);
      this.selectOption.customerTimeListOptions = [
        { value: "*", label: "*-所有账号", inttp: "" },
      ];
      for (let i = 0; i < res.data.length; i++) {
        if (res.data[i].custno == "" || res.data[i].custno == undefined) {
          this.selectOption.customerTimeListOptions.push({
            value: "无",
            label: "无",
            inttp: "",
          });
        } else {
          this.selectOption.customerTimeListOptions.push({
            value: res.data[i].custno,
            label: res.data[i].custno + "-" + res.data[i].custname,
            inttp: res.data[i].inttp,
          });
        }
      }
    },
    async GetCustNoList () {
      const list = await getCustNoList();
      this.customerListOptions = list;
      this.customerListOptions.unshift({ value: "*", label: "*-所有账号" });
    },
    // 获取类别表 add by sys 20210602
    async getCtgyOptions () {
      var that = this;
      const res = await getSysPrmLst(paramsToFormData({ fedit: "1" }));
      if (res.rspcode === "00000") {
        this.ctgyOptions = res.data
          .filter(function (value, index) {
            return value.prmtp == "STATCTGY" && value.state == "0";
          })
          .map(function (value) {
            return { value: value.prmcode, label: value.prmnm };
          });
      }
      // else {
      //   /* 弹出框提示错误 */
      //   this.$message.error(res.rspcode + "-" + res.rspmsg);
      // }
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
