<template>
  <div class="app-container">
    <el-form :model="formModel"
             id="searchform"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="归属机构："
                        prop="cont"
                        class="mocditem">
            <!-- <el-select clearable
                       filterable
                       placeholder="请选择"
                       remote
                       size="mini"
                       style="width: 60%"
                       v-model="formModel.deptid">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in entpLst">
              </el-option>
            </el-select> -->
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        style="font-size: 12px;width: 70%;"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="formModel.deptid" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="系统渠道："
                        prop="inchnl"
                        class="mocditem">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       size="mini"
                       style="width: 60%"
                       v-model="formModel.inchnl">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.minChnlListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="8">
          <el-form-item label="退订产品："
                        prop="cont"
                        class="mocditem">
            <el-select clearable
                       filterable
                       placeholder="请选择"
                       size="mini"
                       style="width: 60%"
                       v-model="formModel.prdtid">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.productListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="8">
          <el-form-item label="退订代码："
                        prop="cont"
                        class="mocditem">
            <el-input style="width: 60%"
                      size="mini"
                      v-model="formModel.cont"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-if="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="退订名称："
                        prop="cdnm"
                        class="mocditem">
            <el-input size="mini"
                      style="width: 60%"
                      v-model="formModel.cdnm"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="业务渠道："
                        class="mocditem"
                        prop="bcode">
            <!-- v-if="formModel.custno" -->
            <el-select v-model="formModel.bcode"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 60%">
              <el-option v-for="item in inchnlLists"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="退订通道："
                        class="mocditem"
                        prop="chnlno">
            <el-select v-model="formModel.chnlno"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 60%">
              <el-option v-for="item in chnlnoLists"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="8">
          <el-form-item label="退订模板："
                        prop="tplnolst">
            <el-select v-model="formModel.tplnolst"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择"
                       style="width: 60%">
              <el-option v-for="item in tplnolst"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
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
                   icon="fa fa-plus"
                   @click="addLst">
          新增
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-edit"
                   @click="detail">
          修改
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-eye"
                   @click="batchStartOrStop(0)">
          启用
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-eye-slash"
                   @click="batchStartOrStop(1)">
          停用
        </el-button>
        <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   :disabled="delDisable"
                   @click="delLst">
          删除
        </el-button>
        <el-button size="mini"
                   :icon="advarceIconClass"
                   @click="toggleAdvanceSearch">
          展开</el-button>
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
                 @cell-dblclick="cellDBLClickEvent"
                 :data="tableData"
                 v-loading="loading"
                 :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'state'">
            <span v-if="row.state == '0'"
                  style="color: #1ab394">启用</span>
            <span v-else-if="row.state == '1'"
                  style="color: #ed5666">停用</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'prdtid'">
            <span v-if="row.prdtid == '*'">*-所有产品</span>
            <span v-else>{{ row.prdtid }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'inchnl'">
            <span v-if="row.inchnl == '*'">*-所有渠道</span>
            <span v-else>{{ row.inchnl }}</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'bcode'">
            <span v-if="row.bcode == '*'">*-所有渠道</span>
            <span v-else>{{ row.bcode }}</span>
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'inchnllist'">
            {{changedan(row.inchnllist)}}
          </template> -->
          <template v-slot="{ row }"
                    v-else-if="column.field == 'deptid'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center"
                  v-if="row.deptid == '*'">*-所有机构</span>
            <span v-else
                  style="color: #1c84c6; cursor: pointer; text-align: center"
                  :title="branchchange(row.deptid)">{{
              row.deptid
            }}</span>
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'tplnolst'">
            <span v-if="row.tplnolst == '*'">*-所有模板</span>
            <span v-else>{{ tplnolstchange(row.tplnolst) }}</span>
          </template> -->
        </vxe-table-column>
      </vxe-table>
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
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange"></vxe-pager>
    </div>

    <motd-dialog ref="phaccmapDialog"
                 :id="dialogId"
                 :visible.sync="dialogVisible"
                 @get-data="getDataFirstPage"
                 :branchList="customerListOptions"
                 :type="this.type"></motd-dialog>
  </div>
</template>

  <script>
import { motdGetlst, MotdUpdStat, motdDel } from "@/api/RValdTime";
import { deepClone, paging } from "@/utils/index.js";
import motdDialog from "./components/motdDialog.vue";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getinchList,getChnlNoLst } from "@/api/commonApi";
import { getproductinfo } from "@/api/product";
import { getlst } from "@/api/Busscode";
import { getBconttplList } from "@/api/smssending";
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "motd",
  components: { motdDialog, Treeselect },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectTableData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 归属机构格式转换 add by zhy 20230829
    branchchange (data) {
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
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      allTableData: [],
      selectTableData: [],
      tableData: [],
      type: "",
      tableColumnList: [
        {
          type: "checkbox",
          width: "40px",
        },
        {
          field: "deptid",
          title: "归属机构",
          'min-width': "150px",
        },
        {
          field: "cont",
          title: "退订代码",
          'min-width': "100px",
        },
        {
          field: "cdnm",
          title: "退订名称",
          'min-width': "150px",
        },
        // {
        //   field: "prdtid",
        //   title: "退订产品",
        //   "min-width": 150,
        // },
        {
          // 系统渠道 add by fqf 20210419
          field: "inchnl",
          title: "系统渠道",
          "min-width": 150,
        },
        {
          field: "bcode",
          title: "业务渠道",
          'min-width': 150,
        },
        {
          field: "chnlno",
          title: "退订通道",
          'min-width': 150,
        },
        // {
        //   field: "tplnolst",
        //   title: "退订模板",
        //   'min-width': 220,
        // },
        {
          field: "state",
          title: "状态",
          "min-width": 80,
        },
        {
          field: "lasttime",
          sortable: true,
          title: "最后更新时间",
          "min-width": 200,
        },
        {
          field: "remark",
          title: "备注",
          "min-width": 100,
          // 固定宽度，文本超长省略显示 add by czd 2020/5/6
        },
      ],
      loading: false,
      dialogVisible: false,
      dialogId: "",
      formModel: {
        custno: "",
        cdnm: "",
        cont: "",
        prdtid: "",
        inchnl: "", // 系统渠道 add by fqf 20210419
        deptid: null, //法人行社 add by wcy 20230315
        bcode: "", //业务渠道 add by zhy 20230718
        chnlno: "",
      },
      customerListOptions: [{ value: "*", label: "*-所有渠道" }],
      customerOptions: [],
      // 搜索中的短信账号数据 add by fqf 20210202
      searchModel: {
        customerOptions: [],
        matchRes: [], //搜索出的结果集
        offset: 15, //起始值
        limit: 15, //每页个数
      },
      showModel: {
        advanceSearchFlag: false,
        productListOptions: [], // 添加所有产品 add by sys 20210123
        /* 新增页面中的短信账号数据 add by fqf 20210202 */
        customerOptions: [],
        /* 新增页面中的渠道管理数据 add by fqf 20210202 */
        minChnlListOptions: [{ value: "*", label: "*-所有渠道" }], // 添加所有渠道 add by sys 20211012
        matchRes: [], //搜索出的结果集
        offset: 15, //起始值
        limit: 15, //每页个数
        inchnl: ["*"], // 系统渠道 改为多选 add by sys 20211012
        prdtid: ["*"], // 产品 改为多选 add by sys 20211013
      },
      prdtidOptions: [],
      legalentpList: [], //法人机构 新增/编辑 add by wcy 20230314
      entpLst: [], //机构列表 用于字段翻译 add by wcy 20230314
      rules: {
        cont: [
          { min: 0, max: 20, message: "请输入1~20个字符", trigger: "blur" },
          { required: true, message: "请输入退订代码", trigger: "blur" },
        ],
        cdnm: [
          { min: 0, max: 40, message: "请输入1~40个字符", trigger: "blur" },
          { required: true, message: "请输入退订名称", trigger: "blur" },
        ],
        custno: [
          //二批次-归属账号改短信账号
          { required: true, message: "请选择短信账号", trigger: "change" },
        ],
        prdtid: [
          { required: true, message: "请选择退订产品", trigger: "change" },
        ],
        inchnl: [
          // 系统渠道 add by fqf 20210419
          { required: true, message: "请选择渠道", trigger: "change" },
        ],
        remark: [
          { min: 0, max: 250, message: "请输入1~250个字符", trigger: "blur" },
        ],
      },
      advanceSearchFlag: false, //展开条件显示隐藏
      advarceIconClass: "fa fa-chevron-circle-down", //展开条件按钮图标
      inchnlLists: [],
      chnlnoLists:[],
      // tplnolst: [],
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
    await this.getOrgList();
    await this.getinchList();
    // await this.getproductinfo();
    await this.inchnlList();
    await this.GetChnlNoLst();
    await this.getTplNoList();
    await this.getData();
  },
  methods: {
    // 新增
    addLst () {
      this.dialogId = "0";
      this.dialogVisible = true;
      this.type = "add";
    },
    //展开
    toggleAdvanceSearch () {
      this.advanceSearchFlag = !this.advanceSearchFlag;
      if (!this.advanceSearchFlag) {
        this.advarceIconClass = "fa fa-chevron-circle-down";
      } else {
        this.advarceIconClass = "fa fa-chevron-circle-up";
      }
    },

    /* 双击弹窗 */
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.id;
      this.dialogVisible = true;
      this.type = "update";
    },
    // 批量启用、停用
    async batchStartOrStop (data) {
      if (this.selectTableData.length !== 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let params = {};
      params.ids = this.selectTableData[0].id;
      params.state = data;
      await MotdUpdStat(params).then((res) => {
        if (res.rspcode == "00000") {
          if (data == "0") {
            this.$message.success("启用成功");
          } else {
            this.$message.success("停用成功");
          }
        }
        this.getData();
      });
    },
    // 批量删除
    delLst () {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectTableData.length; i++) {
        ids += this.selectTableData[i].id + ",";
      }
      // 去除首尾的逗号
      ids = ids.replace(/^,*|,*$/g, "");
      this.$confirm(
        "确认要删除这" + this.selectTableData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          const res = await motdDel({ ids: ids, state: "2" });
          if (res.rspcode == "00000") {
            this.$message.success("删除成功");
            this.getData();
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    /* 获取表格数据 */
    async getData () {
      this.loading = true;
      let params = {};
      if (this.formModel.custno) params.custno = this.formModel.custno;
      if (this.formModel.cdnm) params.cdnm = this.formModel.cdnm;
      if (this.formModel.cont) params.cont = this.formModel.cont;
      if (this.formModel.prdtid) params.prdtid = this.formModel.prdtid;
      if (this.formModel.inchnl) params.inchnl = this.formModel.inchnl;
      if (this.formModel.deptid) params.deptid = this.formModel.deptid;
      if (this.formModel.bcode) params.bcode = this.formModel.bcode;
      if (this.formModel.chnlno) params.chnlnolst = this.formModel.chnlno;
      // if (this.formModel.tplnolst) params.tplno = this.formModel.tplnolst;
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;

      await motdGetlst(params).then(async (res) => {
        if (res.rspcode === "00000") {
          this.allTableData = deepClone(res.data);
          this.allTableData.sort((a, b) => {
            return b.lasttime.localeCompare(a.lasttime);
          });
          this.tableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.totalResult = parseInt(res.totalnum);

          this.selectTableData = [];
        }
        this.loading = false;
      });
    },
    /* 表格选择事件 */
    selectChangeEvent () {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 回到第一页搜索
    async getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(
        this.allTableData.slice().sort((a, b) => {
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
    //点击修改 add by zhy 20230710
    detail () {
      if (this.selectTableData.length !== 1) {
        this.$message.error("请选中一项表格内容");
      } else {
        // this.dialogId = row.id;
        this.dialogId = this.selectTableData[0].id;
        this.type = "update";
        this.dialogVisible = true;
      }
    },
    /*Char8改为日期类型*/
    formatCharToDateTime (strDate) {
      if (strDate) {
        return strDate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
      }
      return strDate;
    },
    //转换渠道格式 add by zhy 20230711
    changedan (data) {
      data = data.replace(/^,*|,*$/g, "");
      return data;
    },
    //获取机构列表 add by zhy 20230718
    async getOrgList () {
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
    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then((res) => {
        this.showModel.minChnlListOptions = [];
        res.data.forEach((item, index) => {
          item.value = item.inchnl;
          item.label = `${item.inchnl} - ${item.inchnlnm}`;
          this.showModel.minChnlListOptions.push(item);
        });
      });
    },
    //获取退订产品 add by zhy 20230720
    // getproductinfo() {
    //   getproductinfo().then((res) => {
    //     res.data.forEach((item, index) => {
    //       item.value = item.prdtid;
    //       item.label = `${item.prdtid} - ${item.prdtname}`;
    //     });
    //     this.showModel.productListOptions = res.data;
    //   });
    // },
    //新增业务渠道 add by zhy 20230731
    inchnlList () {
      getlst().then((res) => {
        res.data.forEach((item, index) => {
          item.value = item.bcode;
          item.label = `${item.bcode} - ${item.bcodenm}`;
        });
        this.inchnlLists = res.data;
      });
    },
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.chnlnoLists.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          servno: res.data[i].servno
        });
      }
    },

    //退订模板格式转变  add by zhy 20230904
    tplnolstchange (data) {
      const trimmedStr = data.trim();
      const result = trimmedStr.replace(/^,|,$/g, "");
      return result;
    },
    /* 获取用户的短信模板 add by zzw 20230726*/
    getTplNoList () {
      getBconttplList().then((rsp) => {
        if (rsp.rspcode === "00000") {
          var data = rsp.data;
          // this.tplnolst = [];
          for (var i = 0; i < data.length; i++) {
            if (data[i].ftpl != 2) {
              if (data[i].state === "0") {
                // this.tplnolst.push({
                //   value: data[i].tplno,
                //   label: data[i].tplno + "-" + data[i].tplnm,
                // });
                //...
              } else {
                // this.tplnolst.push({
                //   value: data[i].tplno,
                //   label: data[i].tplno + "-" + data[i].tplnm + "(已停用)",
                // });
                //...
              }
            }
          }
        }
      });
    },
  },
};
</script>

  <style scoped>
.mocditem {
  margin-bottom: unset;
}
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}
#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
</style>
<style>
.mocditem .vue-treeselect__control {
  height: 26px;
  line-height: 26px;
  margin-top: 4px;
}
.mocditem .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 28px;
}
</style>
