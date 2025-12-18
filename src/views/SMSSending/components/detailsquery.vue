<template>
  <div>
    <el-dialog title="定时明细查询"
               :visible="visible"
               @close="close"
               top="5vh">
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="ID">
              <el-input disabled
                        v-model="detailModel.id"></el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item label="短信账号">
              <el-input disabled
                        v-model="detailModel.custno"></el-input>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item label="发送机构">
              <el-input disabled
                        v-model="detailModel.branch"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="用户扩展">
              <el-input disabled
                        v-model="detailModel.extrano"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="号码数量">
              <el-input disabled
                        v-model="detailModel.phcnt"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品编号">
              <el-input disabled
                        v-model="detailModel.prdtid"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务号">
              <el-input disabled
                        v-model="detailModel.taskno"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="上传的文件"
                          prop="phfile"
                          v-if="detailModel.phone==''">
              <el-col :span="10">
                <div class=" pull-right">
                  <!-- 新标签下载 txt会在新标签页打开 edit by sys 20210827 -->
                  <a href="#"
                     @click="downloadfile"
                     style="font-style:italic"
                     v-model="detailModel.phfile">
                    <i aria-hidden="true"
                       class="fa fa-sticky-note-o green"></i>
                    点此链接可下载
                  </a>
                </div>
              </el-col>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="批次号"
                          v-if="detailModel.phone==''">
              <el-input disabled
                        v-model="detailModel.batno"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="目的号码"
                          v-if="detailModel.phfile==''">
              <el-input disabled
                        rows="5"
                        type="textarea"
                        v-model="detailModel.phone"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="短信内容">
              <el-input disabled
                        style="margin-top: 5px; margin-bottom: 5px;"
                        type="textarea"
                        v-model="detailModel.content"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送状态">
              <!--<el-input v-model="detailModel.status" disabled></el-input>-->
              <el-select clearable
                         disabled
                         placeholder="请选择"
                         v-model="detailModel.state">
                <el-option :key="item.value"
                           :label="item.label"
                           :value="item.value"
                           v-for="item in statusOptions">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="返回码">
              <el-input disabled
                        v-model="detailModel.rescode"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发送时间">
              <el-input disabled
                        v-model="detailModel.sndtime"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最后更新时间">
              <el-input disabled
                        v-model="detailModel.lasttime"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="备注">
              <el-input disabled
                        type="textarea"
                        v-model="detailModel.remark"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getData }">
        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getData">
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
              <span style="color:#337ab7;">{{ row.custno }}</span>
            </template> -->
            <template v-slot="{ row }"
                      v-else-if="column.field == 'content'">
              <span style="color:#337ab7;">{{ row.content }}</span>
            </template>
            <template v-slot="{ row }"
                      v-else-if="column.field == 'phone'">
              <span style="color:#337ab7;">{{ row.phone }}</span>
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
    </el-dialog>
  </div>
</template>

<script>
import { getCustList, getCyclList, batchStartOrStop } from "@/api/smssending.js";

export default {
  name: "operates-dialog",
  components: {},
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
        this.daterange[0] = this.bgdate
        this.daterange[1] = this.eddate
        await this.getCustList();
        await this.getData();
      }
    },
  },
  data () {
    return {
      formModel: {
        custno: '',
        phone: '',
        batno: '',
        prdtid: '',
        retcode: '',
        bgdate: '',
        eddate: '',
        branch: '', //发送机构 add by zhy 20230713
      },
      showModel: {
        advanceSearchFlag: false,
        advarceIconClass: 'fa fa-chevron-circle-down'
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
          field: 'taskno',
          title: '批次号',
          align: "center",
          width: '130px'
        },
        {
          field: 'id',
          title: 'ID',
          sortable: true,
          visible: false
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
          sortable: false,
          width: '120px',
        },
        {
          field: 'content',
          title: '短信内容',
          sortable: false,
          width: '200px'
        },
        {
          field: 'phone',
          title: '号码或文件',
          sortable: false,
          formatter: function (value, row, index) {
            if (value.row.phfile == '') {
              return value.row.phone;
            } else {
              return '请双击进入详情后查看文件';
            }
          }
        },
        {
          field: 'rescode',
          title: '返回码',
          sortable: false,
        },
        {
          field: 'state',
          title: '状态',
          sortable: false,
          width: '80px',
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
          width: '150px',
        }
      ],
      tableData: [

      ],
      selectData: [],
      dialog1Visible: false,
    };
  },
  methods: {
    //获取短信账号列表
    async getCustList () {
      await getCustList()
        .then(async (res) => {
          this.customerListOptions = res.data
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
      // if (this.formModel.custno) params.custno = this.formModel.custno;
      if (this.formModel.branch) params.branch = this.formModel.branch;
      // if (this.formModel.bgdate) params.bgdate = this.formModel.bgdate;
      // if (this.formModel.eddate) params.eddate = this.formModel.eddate;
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
            this.totalResult = parseInt(res.totalnum);
            this.selectData = []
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
    },

    //选中一行
    selectChangeEvent () {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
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
  },
};
</script>

<style scoped>
.el-form-item {
  margin-bottom: 5px !important;
}
</style>