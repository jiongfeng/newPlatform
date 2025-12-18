<template>
  <el-dialog :title="editform.type === 'add' ? '新增产品管理' : editform.type === 'update' ? '编辑产品管理' : '浏览产品管理'"
             :visible="visible"
             @close="close"
             width="65%"
             :close-on-click-modal="false"
             top="10vh">
    <el-form label-position="right"
             label-width="140px"
             :model="editform"
             :rules="rules"
             v-loading="loading"
             ref="editform">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品编号"
                        prop="prdtid">
            <el-input :disabled="acctno == '0' ? false : true"
                      v-model="editform.prdtid"
                      placeholder="由字母或数字组成"></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="产品名称"
                        prop="prdtname">
            <el-input v-model="editform.prdtname"
                      :disabled="editform.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="短信最大长度"
                        prop="maxmsglen">
            <el-input v-model="editform.maxmsglen"
                      :disabled="editform.type == 'readOnly'"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="有效日期"
                        prop="timedate">
            <div class="block">
              <el-date-picker v-model="editform.timedate"
                              style="width: 100%"
                              type="daterange"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              value-format="yyyy-MM-dd"
                              :disabled="editform.type == 'readOnly'">
              </el-date-picker>
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否允许上行"
                        prop="ismo">
            <el-radio-group v-model="editform.ismo"
                            :disabled="editform.type == 'readOnly'">
              <el-radio label="0">不允许</el-radio>
              <el-radio label="1">允许</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <!-- 短信类型 add by zhy 20230711 -->
        <el-col :span="12">
          <el-form-item label="短信类型"
                        prop="instant">
            <el-radio-group v-model="editform.instant"
                            @change="instantChange"
                            :disabled="editform.type == 'readOnly'">
              <el-radio label="1"
                        style="margin-right: 10px">即时短信</el-radio>
              <el-radio label="2"
                        style="margin-right: 10px">验证码短信</el-radio>
              <el-radio label="3"
                        style="margin-right: 10px">群发短信</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否允许群发"
                        prop="grpsnd">
            <el-radio-group v-model="editform.grpsnd"
                            :disabled="editform.type == 'readOnly'">
              <el-radio label="0"
                        :disabled="editform.instant != '2' ? false : true">不允许</el-radio>
              <el-radio label="1"
                        :disabled="editform.instant != '2' ? false : true">允许</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否需要自动补上退订信息字样"
                        prop="needtdmsg">
            <el-radio-group v-model="editform.needtdmsg"
                            :disabled="editform.type == 'readOnly'">
              <el-radio label="0">不需要</el-radio>
              <el-radio label="1">需要</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="发送优先级"
                        prop="sndpri"
                        style="position: relative">
            <el-input-number style="width:  40%"
                             :min="1"
                             :max="8"
                             v-model="editform.sndpri"
                             controls-position="right"
                             :disabled="editform.type == 'readOnly'"></el-input-number>
            <span style="color: #E6A23C;font-size: 12px;margin-left: 5px">1-8，数字越大优先级越高</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="state">
            <el-radio-group v-model="editform.state"
                            :disabled="editform.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <!--      <el-button v-if="acctno == '0'" @click="resetForm('editform')"-->
      <!--      >重置</el-button-->
      <!--      >-->
      <!--      <el-button type="primary" @click="savebutton('editform')"-->
      <!--      >保存</el-button>-->
      <el-button @click="resetForm('editform')"
                 v-if="editform.type == 'add'"
                 :disabled="showModel.loading">重置</el-button>
      <el-button type="primary"
                 @click="savebutton('editform')"
                 v-if="editform.type != 'readOnly'"
                 :disabled="showModel.loading">保存</el-button>
      <el-button type="primary"
                 @click="editform.type = 'update'"
                 v-if="editform.type == 'readOnly'"
                 :disabled="showModel.loading">编辑</el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { addproductinfo, editforminfo, getMaxLength } from "@/api/product";

export default {
  name: "productmanage-dialog",
  props: ["visible", "acctno"],
  watch: {
    visible (value, oldValue) {
      // this.dialogFormVisible = value;
      this.$nextTick(() => {
        this.$refs.editform.resetFields();
      });
      if (value) {
        if (this.acctno != "0") {
          this.editform.type = "readOnly";
          // 详情
          this.myeditinfo(this.acctno);
        } else {
          // 新增
          this.editform.type = "add";
        }
      }
    },
  },
  data () {
    var that = this;
    return {
      maxmsglen: 1000,
      dialogFormVisible: false,

      editform: {
        prdtid: "",
        prdtname: "",
        maxmsglen: "1000",
        instant: "1",
        ismo: "1",
        grpsnd: "1",

        enabledate: "",
        disabledate: "",
        state: "0",
        type: "",
        timedate: [],
        frstpass: "0",//起审条数(老平台注释了，不加接口会报错) add by zhy 20230711
        passintvl: '10', //间隔(老平台注释了，不加接口会报错) add by zhy 20230711
        sndpri: '6',  // 默认6 edit by czd 2020/5/14
        needtdmsg:'0', //是否需要补上退订信息字样 add by syb 20250210
      },
      showModel: {
        loading: false
      },
      rules: {
        prdtid: [
          { required: true, message: "请输入产品编号", trigger: "blur" },
          { min: 1, max: 8, message: "长度在 1 到 8 个字符", trigger: "blur" },
          {
            pattern: /^(([a-zA-Z]+)|(\d+)){1,8}$/,
            message: "由字母或数字组成",
            trigger: "blur",
          },
        ],
        prdtname: [
          {
            required: true,
            message: "请输入产品名称",
            trigger: "blur",
          },
          { min: 1, max: 20, message: "长度在 1 到 20 个字符", trigger: "blur" }
        ],
        maxmsglen: [
          { required: true, message: "请输入短信最大长度", trigger: "blur" },
          {
            validator: function (rule, value, callback) {
              if (typeof value !== "number" && value % 1 !== 0) {
                callback(
                  new Error("请输入0到" + that.maxmsglen + "之间的整数")
                );
              }
              if (value > that.maxmsglen || value < 0) {
                callback(
                  new Error("请输入0到" + that.maxmsglen + "之间的整数")
                );
              } else {
                callback();
              }
            },
            trigger: "blur",
          },
        ],
        timedate: {
          required: true,
          message: "请输入有效日期",
          trigger: "blur",
        },
        sndpri: [
          { required: true, message: '请输入发送优先级', trigger: 'blur' },
        ]
      },
      loading: false
    };
  },

  mounted () {
    this.getmyMaxLength();
    const dateNow = new Date();
    dateNow.setFullYear(new Date().getFullYear() + 30);
    this.editform.timedate[0] = new Date().format("Y-m-d");
    this.editform.timedate[1] = dateNow.format("Y-m-d");
  },

  methods: {
    //获取最大短信长度
    async getmyMaxLength () {
      const formData = new FormData();
      formData.append("prmtp", "SYS");
      formData.append("prmcode", "MaxMsgLen");
      const x = await getMaxLength(formData);

      this.maxmsglen = parseInt(x.data[0].prmval);
    },

    //新增请求
    async myaddproduct () {
      const formData = new FormData();
      formData.append("prdtid", this.editform.prdtid);
      formData.append("prdtname", this.editform.prdtname);
      formData.append("maxmsglen", this.editform.maxmsglen);
      formData.append("instant", this.editform.instant);
      formData.append("ismo", this.editform.ismo);
      formData.append("grpsnd", this.editform.grpsnd);
      formData.append("type", "add");
      formData.append("enabledate", this.editform.timedate[0]);
      formData.append("disabledate", this.editform.timedate[1]);
      formData.append("state", this.editform.state);
      formData.append("frstpass", this.editform.frstpass);
      formData.append("passintvl", this.editform.passintvl);
      formData.append("sndpri", this.editform.sndpri);
      formData.append("needtdmsg", this.editform.needtdmsg);
      const x = await addproductinfo(formData);
      if (x.rspcode == "00000") {
        this.$message({
          type: "success",
          message: "保存成功",
        });
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },

    close () {
      this.$emit("update:visible", false);
      this.resetForm();
    },

    //保存按钮
    savebutton (formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.acctno !== "0") {
            this.myeditproduct();
          } else {
            this.myaddproduct();
          }
        } else {
          this.$message.error("验证错误");
          return false;
        }
      });
    },

    //重置表单验证
    resetForm () {
      this.$refs["editform"].resetFields();
    },

    //编辑显示列表

    async myeditinfo (row) {
      this.loading = true
      const formData = new FormData();
      formData.append("prdtid", row);

      const x = await editforminfo(formData);

      this.editform.state = x.state;
      this.editform.ismo = x.ismo;
      this.editform.instant = x.instant;
      this.editform.grpsnd = x.grpsnd;
      this.editform.maxmsglen = x.maxmsglen;
      this.editform.prdtid = x.prdtid;
      this.editform.prdtname = x.prdtname;
      this.editform.timedate = [x.enabledate, x.disabledate];
      this.editform.sndpri = x.sndpri;
      this.editform.needtdmsg = x.needtdmsg;
      this.loading = false
    },

    //修改
    async myeditproduct () {
      const formData = new FormData();
      formData.append("prdtid", this.editform.prdtid);
      formData.append("prdtname", this.editform.prdtname);
      formData.append("maxmsglen", this.editform.maxmsglen);
      formData.append("instant", this.editform.instant);
      formData.append("ismo", this.editform.ismo);
      formData.append("grpsnd", this.editform.grpsnd);
      formData.append("type", "update");
      formData.append("enabledate", this.editform.timedate[0]);
      formData.append("disabledate", this.editform.timedate[1]);
      formData.append("state", this.editform.state);
      formData.append("frstpass", this.editform.frstpass);
      formData.append("passintvl", this.editform.passintvl);
      formData.append("sndpri", this.editform.sndpri);
      formData.append("needtdmsg", this.editform.needtdmsg);
      const x = await addproductinfo(formData);
      if (x.rspcode == "00000") {
        this.$message({
          type: "success",
          message: "保存成功",
        });
        this.$emit("update:visible", false);
        this.$emit("get-data");
      } else {
        this.$message({
          type: "error",
          message: "修改失败!",
        });
      }
    },
    // 新增验证码信息不允许群发
    instantChange () {
      if (this.editform.instant == '2') {
        this.editform.grpsnd = '0';
      }
    },
  },
};
</script>
<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
