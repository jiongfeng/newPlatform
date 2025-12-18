<template>
  <el-dialog
    title="产品管理"
    :visible.sync="dialogFormVisible"
    @close="close"
    width="70%"
  >
    <el-form
      label-position="right"
      label-width="140px"
      :model="editform"
      :rules="rules"
      ref="editform"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品编号" prop="prdtid">
            <el-input
              :disabled="acctno == '0' ? false : true"
              v-model="editform.prdtid"
              placeholder="由字母和数字组成"
            ></el-input>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="产品名称" prop="prdtname">
            <el-input v-model="editform.prdtname"></el-input>

          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="短信最大长度" prop="maxmsglen">
            <el-input v-model="editform.maxmsglen"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="有效日期" prop="timedate">
            <div class="block">
              <el-date-picker
                v-model="editform.timedate"
                style="width: 100%"
              
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd"
              >
              </el-date-picker>
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否允许上行" prop="ismo">
            <el-radio-group v-model="editform.ismo">
              <el-radio label="0">不允许</el-radio>
              <el-radio label="1">允许</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="信息类型" prop="instant">
            <el-radio-group v-model="editform.instant">
              <el-radio label="0" style="margin-right: 10px"
                >进审核队列</el-radio
              >
              <el-radio label="1" style="margin-right: 10px">普通信息</el-radio>
              <el-radio label="2" style="margin-right: 10px"
                >验证码信息</el-radio
              >
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否允许群发" prop="grpsnd">
            <el-radio-group v-model="editform.grpsnd">
              <el-radio
                label="0"
                :disabled="editform.instant != '2' ? false : true"
                >不允许</el-radio
              >
              <el-radio
                label="1"
                :disabled="editform.instant != '2' ? false : true"
                >允许</el-radio
              >
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="state">
            <el-radio-group v-model="editform.state">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <div style="text-align: right; margin-right: 4%">
        <el-button type="primary" @click="savebutton('editform')"
          >保存</el-button
        >
        <el-button
          v-if="acctno == '0'"
          @click="resetForm('editform')"
          >重置</el-button
        >
      </div>
    </el-form>
  </el-dialog>
</template>

<script>
import { addproductinfo, editforminfo, getMaxLength } from "@/api/product";

export default {
  name: "productmanage-dialog",
  props: ["visible", "acctno"],
  watch: {
    visible(value, oldValue) {
      this.dialogFormVisible = value;
      if (value) {
        if (this.acctno != "0") {
          // 详情

          this.myeditinfo(this.acctno);
        } else {
          // 新增

          this.$nextTick(() => {
            this.$refs.editform.resetFields();
          });
        }
      }
    },
  },
  data() {
    var that = this;
    return {
      maxmsglen: 500,
      dialogFormVisible: false,

      editform: {
        prdtid: "",
        prdtname: "",
        maxmsglen: "500",
        instant: "1",
        ismo: "1",
        grpsnd: "1",

        enabledate: "",
        disabledate: "",
        state: "0",
        type: "",
        timedate: [],
      },

      rules: {
        prdtid: [
          { required: true, message: "请输入产品编号", trigger: "blur" },
          { min: 2, max: 8, message: "长度在 2 到 8 个字符", trigger: "blur" },
          {
            pattern: /^(?![a-zA-Z]+$)(?!\d*$)[A-Za-z0-9]+$/,
            message: "必须由字母和数字组成",
            trigger: "blur",
          },
        ],
        prdtname: {
          required: true,
          message: "请输入产品名称",
          trigger: "blur",
        },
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
      },
    };
  },

  mounted() {
    this.getmyMaxLength();
      const dateNow = new Date();
          dateNow.setFullYear(new Date().getFullYear() + 30);
          this.editform.timedate[0] = new Date().format("Y-m-d");
          this.editform.timedate[1] = dateNow.format("Y-m-d");
          
  },

  methods: {
    //获取最大短信长度
    async getmyMaxLength() {
      const formData = new FormData();
      formData.append("prmtp", "SYS");
      formData.append("prmcode", "MaxMsgLen");
      const x = await getMaxLength(formData);

      this.maxmsglen = parseInt(x.data[0].prmval);
    },

 
    // 初始化新增数据

    //新增请求
    async myaddproduct() {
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

      const x = await addproductinfo(formData);
      if (x.rspcode == "00000") {
        this.$message({
          type: "success",
          message: "新增成功!",
        });
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },

    close() {
      this.$emit("update:visible", false);
      this.resetForm()
    },

    //保存按钮

    savebutton(formName) {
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
    resetForm() {
      this.$refs["editform"].resetFields();


     
    },

    //编辑显示列表

    async myeditinfo(row) {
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
    },

    //修改

    async myeditproduct() {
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

      const x = await addproductinfo(formData);
      if (x.rspcode == "00000") {
        this.$message({
          type: "success",
          message: "修改成功!",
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
  },
};
</script>
