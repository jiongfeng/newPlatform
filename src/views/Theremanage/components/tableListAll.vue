<template>
  <div class="app-container">
    <el-form ref="formModel"
             :rules="rules"
             :model="formModel"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="归属机构"
                        prop="orgNo"
                        style="margin-bottom:20px;">
            <el-select v-model="formModel.orgNo"
                       style="width:320px"
                       class="custom-select"
                       disabled
                       placeholder="">
              <template #prefix>
                <i class="el-input__icon el-icon-search"
                   style="cursor: pointer;float: right;"
                   @click="handleinstitutionClick"></i>
              </template>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="渠道名称"
                        prop="chnlNo"
                        style="margin-bottom:20px;">
            <el-select filterable
                       placeholder="请选择"
                       style="width:320px"
                       v-model="formModel.chnlNo">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.ChanListOption">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="验证类型"
                        style="margin-bottom:20px;">
            <el-select filterable
                       placeholder="请选择"
                       style="width:320px"
                       v-model="formModel.fctgy"
                       @change="fctgyChange">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.FctgyListOption">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="模板下载:"
                        style="margin-bottom:20px;">
            <div class="pull-left"
                 v-if="formModel.fctgy=='1'">
              <span><i class="fa fa-file-text-o green"></i></span>
              <a download="batcheckTriTemplate.csv"
                 href="/template/batcheckTriTemplate.csv"
                 style="font-style: italic">
                csv &ensp;三要素模板下载
              </a>
            </div>
            <div class="pull-left"
                 v-if="formModel.fctgy=='2'">
              <span><i class="fa fa-file-text-o green"></i></span>
              <a download="batcheck2ndTemplate.csv"
                 href="/template/batcheck2ndTemplate.csv"
                 style="font-style: italic">
                csv &ensp;二次卡模板下载
              </a>
            </div>
            <div class="pull-left"
                 v-if="formModel.fctgy=='3'">
              <span><i class="fa fa-file-text-o green"></i></span>
              <a download="batcheckStatTemplate.csv"
                 href="/template/batcheckStatTemplate.csv"
                 style="font-style: italic">
                csv &ensp;号码状态模板下载
              </a>
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="上传文件"
                        prop="filenm"
                        style="margin-left: 15px">
            <el-upload :action="uploadaction"
                       :data="upFileModel"
                       :on-remove="onRemove"
                       :on-success="uploadSuccess"
                       :before-upload="beforeUpload"
                       accept=".csv"
                       :on-exceed="handleExceed"
                       class="upload-demo"
                       ref="upload"
                       :limit="1">
              <el-button size="small"
                         type="primary"
                         slot="trigger">点击上传</el-button>
              <div slot="tip"
                   class="el-upload__tip">
                只支持csv文件类型
              </div>
            </el-upload>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-button type="primary"
               @click="submitFileForm('formFileModel')"> 保存</el-button>
  </div>
</template>

<script>
import { savefile } from '@/api/checkapi';
import { getinchList } from "@/api/commonApi";
import { CheckApi_upload } from "@/utils/url";
import store from "@/store";

export default {
  name: "tableListAll",
  components: {},
  computed: {

  },

  data () {
    return {
      formModel: {
        telNo: "",
        idNo: "",
        name: "",
        fromTp: "1",
        reqNo: "",
        chnlNo: "SMSS",
        orgNo: "8990000-贵州农信（总行）",
        fctgy: '1',
        dateTime: '',
        filename: "",
        filesize: "",
        OTeleTp: "",
      },
      showModel: {
        loading: false,
        telNo: "",
        idNo: "",
        name: "",
        dateTime: '',
        advanceSearchFlag: false,
        advarceIconClass: 'fa fa-chevron-circle-down',
        agentid: '8990000',
        entpNm: '',
        ChanListOption: [],
        productListOptions: [],
        advanceSearchFlag: false,
        FctgyListOption: [
          { value: '1', label: '三要素验证' },
          { value: '2', label: '二次卡验证' },
          { value: '3', label: '号码状态验证' },
        ]
      },
      rules: {
        orgNo: [
          { required: true, message: '请输入归属机构', trigger: 'blur' }
        ],
        chnlNo: [
          { required: true, message: '请输入渠道名称', trigger: 'blur' }
        ],
        telNo: [
          { required: true, message: '请输入接收号码', trigger: 'blur' }
        ],
        name: [{ required: true, message: "请输入姓名", trigger: "blur" }],
        idNo: [
          { required: true, message: "请输入证件号码", trigger: "blur" },
          {
            pattern: /^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$|^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}([0-9]|X)$/,
            message: "身份证格式错误!",
            trigger: "blur",
          },
        ],
      },
      entpModel: {
        defaultProps: {
          children: 'children',
          label: 'label'
        },
        treeData: [],
        curNode: '',
        pentpid: '',
        entpFormVisible: false,
        entpNm: '',
      },
      uploadaction: CheckApi_upload,
      phoneListNum: {
        yd: 0,
        lt: 0,
        dx: 0,
        ioT: 0,
      },
      phoneListModel: {
        yd: "",
        lt: "",
        dx: "",
        ioT: "",
      },
      checkRetList: {
        rspCode: "",
        rspDesc: "",
        chkRetDesc: "",
        teleTpDesc: "",
      },
      uploadModel: {
        orifilenm: "",
        savedir: "",
        filenm: "",
        fileext: "",
        filesize: "",
        remark: "",
        showtxt: "",
        thmbext: "",
        thmbnm: "",
        thmbsize: "",
        thmburl: "",
        thmbtime: "",
        ctgy: "",
        chnlno: "", // 添加通道编号 add by sys 20210108
      },
      msgtext: "",
      spanShowCount: '共有号码：0个（移动/广电：0，联通：0，电信：0）',  // 去除物联网卡 add by zhy 20231109
      showCheckRet: "",
      verify_MobileList: {//后端返回接入号码正则校验 add by syb 20220330
        verify_Mobile_Iot: '',
        verify_Mobile_YD: '',
        verify_Mobile_LT: '',
        verify_Mobile_DX: '',
        verify_MobileAndIot: '',
        verify_OneMobileAndIot: ''
      },
      upFileModel: {
        token: store.getters.token,
      }
    }
  },
  mounted () {
    this.getinchList()
  },
  methods: {
    fctgyChange () {
      this.formModel.name = '';
      this.formModel.telNo = '';
      this.formModel.idNo = '';
      this.showModel.dateTime = new Date();
    },
    // 点击归属机构 add by zhy 20230703
    handleinstitutionClick () {
      this.entpFormVisible = true;
    },
    // 文件上传之前
    beforeUpload (file) {
      let index = file.name.lastIndexOf(".");
      let fileType = file.name.substr(index + 1);
      if (fileType !== "csv") {
        this.$message.error("只支持csv文件类型");
        return false;
      }


      // if (this.uploadModel.filenm !== "") {
      //   this.$message.error("只能上传一个文件1");
      //   return false;
      // }
    },
    // 超过上传文件个数事件
    onExceed () {
      this.$message.error("只能上传一个文件2");
    },
    handleExceed () {
      this.$message.error("只能上传一个文件");
    },
    // 上传成功之后
    uploadSuccess (response, file, fileList) {
      this.formModel.filename = response.filename;
      this.formModel.filesize = response.size;
      if (response.rspmsg != "Success") {
        this.$message.error(JSON.stringify(response.rspmsg));
      }
    },
    // 文件移除
    onRemove: function () {
      this.uploadModel.filenm = "";
    },
    //批量文件保存提交表单
    submitFileForm () {
      let that = this
      this.formModel.orgNo = this.showModel.agentid;
      if (this.formModel.filename == null || this.formModel.filename == "") {
        this.$message.error("请上传文件！");
        return false;
      }
      savefile(this.formModel).then(res => {
        if (res.rspcode !== "00000") {
          // this.$message.error(res.rspmsg);
        } else {
          this.$message.success('保存成功');
          setTimeout(function () {
            // 在组件的方法中进行页面跳转
            that.$router.push('/checktri');
          }, 3000);
        }
      })
    },
    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = item.inchnl + '-' + item.inchnlnm
        })
        this.showModel.ChanListOption = res.data
        return this.showModel.ChanListOption;
      })
    },
  }
}
</script>

<style scoped>
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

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
