<template>
  <el-dialog
    :title="formModel.type == 'add'? '新增接口模板': formModel.type == 'update'? '编辑接口模板': '浏览接口模板'"
    :visible="visible"
    width="60%"
    top="5vh"
    @close="close"
  >
    <el-form
      :model="formModel"
      :rules="rules"
      ref="formModel"
      label-width="100px"
      class="intfconf-ruleForm"
    >
      <el-row style="margin-top: 10px">
        <span class="collapse">基础信息</span>
        <el-divider></el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="接口编码" prop="intfcode">
              <el-input v-model="formModel.intfcode" :disabled="formModel.type != 'add'"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接口名称" prop="intfname">
              <el-input v-model="formModel.intfname" :disabled="formModel.type == 'readOnly'"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="接口类型" prop="commtp">
              <el-select
                v-model="formModel.commtp"
                placeholder="请选择"
                clearable
                :disabled="formModel.type == 'readOnly'"
              >
                <el-option
                  v-for="item in showModel.commtpOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报文格式" prop="datatp">
              <el-select
                v-model="formModel.datatp"
                placeholder="请选择"
                clearable
                :disabled="formModel.type == 'readOnly'"
              >
                <el-option
                  v-for="item in showModel.datatpOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态" prop="state">
              <el-radio-group v-model="formModel.state" disabled>
                <el-radio label="0">启用</el-radio>
                <el-radio label="1">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input
                type="textarea"
                v-model="formModel.remark"
                :autosize="{ minRows: 2, maxRows: 4}"
                :disabled="formModel.type == 'readOnly'"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-row>

      <el-row>
        <span class="collapse">通道发送</span>
        <el-divider></el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="允许通道发送" prop="chnlsnd">
              <el-radio-group
                v-model="formModel.chnlsnd"
                :disabled="formModel.type == 'readOnly'"
              >
                <el-radio label="0">不允许</el-radio>
                <el-radio label="1">允许</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row  v-show="this.formModel.chnlsnd === '1'">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="通道参数模板" prop="chnlprmtpl" >
                <el-input
                  type="textarea"
                  rows="8"
                  v-model="formModel.chnlprmtpl"
                  @blur="intputBlur"
                  :disabled="formModel.type == 'readOnly'"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="通道发送函数" prop="sndfunc">
                <el-input v-model="formModel.sndfunc" :disabled="formModel.type == 'readOnly'"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="'通道发送成功\n表达式'" prop="ssuccexpr" class="foldLabel">
                <el-input v-model="formModel.ssuccexpr" :disabled="formModel.type == 'readOnly'"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item :label="'通道失败重发\n表达式'" prop="sretryexpr" class="foldLabel">
                <el-input v-model="formModel.sretryexpr" :disabled="formModel.type == 'readOnly'"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="允许群发发送" prop="batsnd">
                <el-radio-group v-model="formModel.batsnd" :disabled="formModel.type == 'readOnly'">
                  <el-radio label="0">不允许</el-radio>
                  <el-radio label="1">允许</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="群发必须所有号码正确" prop="batchkall" class="foldLabel">
                <el-radio-group v-model="formModel.batchkall" :disabled="formModel.type == 'readOnly'">
                  <el-radio label="0">否</el-radio>
                  <el-radio label="1">是</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row v-show="formModel.commtp=='HTTP'">
            <el-col :span="12">
              <el-form-item label="状态处理模式" prop="rcvpush">
                <el-radio-group v-model="formModel.rcvpush" :disabled="formModel.type == 'readOnly'">
                  <el-radio label="0">主动获取</el-radio>
                  <el-radio label="1" >接收推送</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-show="formModel.rcvpush=='1'">
              <el-form-item label="接收推送目录" prop="rcvdir" >
                <el-input v-model="formModel.rcvdir" :disabled="formModel.type == 'readOnly'"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-row>
      </el-row>

      <el-row>
        <span class="collapse">用户接入</span>
        <el-divider></el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="允许下游接入" prop="mtaccess">
              <el-radio-group
                v-model="formModel.mtaccess"
                :disabled="formModel.type == 'readOnly'"
              >
                <el-radio label="0">不允许</el-radio>
                <el-radio label="1">允许</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row  v-show="this.formModel.mtaccess === '1'">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="用户参数模板" prop="userprmtpl">
                <el-input
                  type="textarea"
                  rows="8"
                  v-model="formModel.userprmtpl"
                  @blur="intputBlur"
                  :disabled="formModel.type == 'readOnly'"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="使用默认产品" prop="prtdef">
                <el-radio-group
                  v-model="formModel.prtdef"
                  :disabled="formModel.type == 'readOnly'"
                >
                  <el-radio label="0">否</el-radio>
                  <el-radio label="1">是</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="通道登录" prop="chnllogin">
                <el-radio-group
                  v-model="formModel.chnllogin"
                  :disabled="formModel.type == 'readOnly'"
                >
                  <el-radio label="0">无</el-radio>
                  <el-radio label="1">有</el-radio>
                  <el-radio label="2">不校验密码</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="上行短信分发" prop="modsptch">
                <el-radio-group
                  v-model="formModel.modsptch"
                  :disabled="formModel.type == 'readOnly'"
                >
                  <el-radio label="0">无</el-radio>
                  <el-radio label="1">主动推送</el-radio>
                  <el-radio label="2">机构查询</el-radio>
                  <el-radio label="3">主动推送+机构查询</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20" v-show="this.formModel.modsptch === '1'|| this.formModel.modsptch === '3'">
            <el-col :span="12">
              <el-form-item :label="'上行短信分发\n函数'" prop="modsfunc" class="foldLabel">
                <el-input v-model="formModel.modsfunc" :disabled="formModel.type == 'readOnly'"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="'上行短信分发\n成功表达式'" prop="msuccexpr" class="foldLabel">
                <el-input v-model="formModel.msuccexpr" :disabled="formModel.type == 'readOnly'"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="状态报告分发" prop="statdsptch" >
                <el-radio-group
                  v-model="formModel.statdsptch"
                  :disabled="formModel.type == 'readOnly'"
                >
                  <el-radio label="0">无</el-radio>
                  <el-radio label="1">主动推送</el-radio>
                  <el-radio label="2">机构查询</el-radio>
                  <el-radio label="3">主动推送+机构查询</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20" v-show="this.formModel.statdsptch === '1'|| this.formModel.statdsptch == '3'">
            <el-col :span="12">
              <el-form-item :label="'状态报告分发\n函数'" prop="rdsfunc" class="foldLabel">
                <el-input v-model="formModel.rdsfunc" :disabled="formModel.type == 'readOnly'"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="'状态报告分发\n成功表达式'" prop="rsuccexpr" class="foldLabel">
                <el-input v-model="formModel.rsuccexpr" :disabled="formModel.type == 'readOnly'"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-row>
      </el-row>
    </el-form>
    <template #footer>
      <el-button
        @click="resetForm('formModel')"
        v-if="formModel.type == 'add'"
        :disabled="showModel.loading"
      >
        重置
      </el-button>
      <el-button
        type="primary"
        @click="submitForm('formModel')"
        v-if="formModel.type != 'readOnly'"
        :disabled="showModel.loading"
      >
        保存
      </el-button>
      <el-button
        type="primary"
        @click="formModel.type = 'update'"
        v-if="formModel.type == 'readOnly'"
        :disabled="showModel.loading"
      >
        编辑
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
  import {formatJSON, paramsToFormData} from "@/utils/tools";
  import {addIntfConf, getDetail, updateIntfConf} from "@/api/basicSetting";

  export default {
    name: "intfconf-detail",
    props: ["visible", "id"],
    watch: {
      async visible(value, oldValue) {
        if (value) {
          this.$nextTick(() => {
            this.resetForm('formModel')
          })
          if (this.id != "0") {
            this.formModel.type = "readOnly";
            await this.getInfo(this.id)
          } else {
            this.formModel.type = "add";
          }
        }
      }
    },
    data() {
      return {
        formModel: {
          intfcode:'',
          intfname:'',
          datatp: '',
          state: '0',
          remark: '',
          chnlprmtpl: '',
          userprmtpl: '',
          chnllogin: '0',
          chnlsnd: '0',
          chnlcallb: '0',
          modsptch: '0',
          statdsptch: '0',
          sndfunc:'',
          ssuccexpr:'',
          sretryexpr:'',
          modsfunc:'',
          msuccexpr:'',
          rdsfunc:'',
          rsuccexpr:'',
          commtp:'',
          mtaccess:'0',
          batsnd:'0',
          batchkall:'0',
          prtdef:'0',
          type:'',
          rcvdir:'',
          rcvpush:'0'
        },
        showModel: {
          loading: false,
          datatpOptions: [
            {value: '1', label: 'XML'},
            {value: '2', label: 'Json'},
            {value: '3', label: 'String'},
          ],
          commtpOptions:[
            {value: 'Pers', label: 'Socket协议'},
            {value: 'HTTP', label: 'Http协议'}
          ],
        },
        rules: {
          intfcode: [
            { required: true, message: '请输入接口编码', trigger: 'blur' },
            { min: 0, max: 16,message: '请输入1~16个字符', trigger: 'blur'  },
            // {pattern: /^(?![^a-zA-Z]+$)(?!\D+$).{0,}$/, message: '必须由字母和数字组成', trigger: 'blur' }
          ],
          intfname:[
            { required: true, message: '请输入接口名称', trigger: 'blur' },
            { min: 0, max: 64,message: '请输入1~64个字符', trigger: 'blur'  }
          ],
          chnlprmtpl: [
            { min: 0, max: 2047,message: '请输入1~2047个字符', trigger: 'blur'  }
          ],
          userprmtpl: [
            { min: 0, max: 2047,message: '请输入1~2047个字符', trigger: 'blur'  }
          ],
          remark: [
            { min: 0, max: 255,message: '请输入1~255个字符', trigger: 'blur'  }
          ],
          sndfunc: [
            { min: 0, max: 64,message: '请输入1~64个字符', trigger: 'blur'  }
          ],
          ssuccexpr: [
            { min: 0, max: 255,message: '请输入1~255个字符', trigger: 'blur'  }
          ],
          sretryexpr: [
            { min: 0, max: 511,message: '请输入1~511个字符', trigger: 'blur'  }
          ],
          modsfunc: [
            { min: 0, max: 64,message: '请输入1~64个字符', trigger: 'blur'  }
          ],
          msuccexpr: [
            { min: 0, max: 255,message: '请输入1~255个字符', trigger: 'blur'  }
          ],
          rdsfunc: [
            { min: 0, max: 64,message: '请输入1~64个字符', trigger: 'blur'  }
          ],
          rsuccexpr: [
            { min: 0, max: 255,message: '请输入1~255个字符', trigger: 'blur'  }
          ],
          commtp:[
            { required: true, message: '请选择接口类型', trigger: 'change' }
          ],
          datatp:[
            { required: true, message: '请选择报文格式', trigger: 'change' }
          ],
        }
      }
    },
    methods: {
      /* 关闭弹窗事件 */
      close() {
        this.$emit("update:visible", false);
      },
      /*通道参数模板和用户参数模板鼠标失去焦点事件   node by zhl on 2018/8/22*/
      intputBlur(event) {
        let val=event.target.value;
        if(val){
          event.target.value = this.jsonFormat(val);
        }
      },
      /* Json格式化 */
      jsonFormat:function(val){
        if (val) {
          try {
            return formatJSON(val, "    ", false);
          }
          catch (err) {
            this.$message.error("Json格式有误，请检查！");
            return val;
          }

        }
      },
      // 重置表单
      resetForm(formName) {
        this.$refs[formName].resetFields();
      },
      // 提交账号信息表单
      submitForm(formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            /* 验证Json是否正确 */
            if(this.formModel.chnlprmtpl){
              try {
                formatJSON(this.formModel.chnlprmtpl, "    ", false);
              }
              catch (err) {
                this.$message.error("通道参数模板Json格式有误，请检查！");
                return;
              }
            }
            if(this.formModel.userprmtpl){
              try {
                formatJSON(this.formModel.userprmtpl, "    ", false);
              }
              catch (err) {
                this.$message.error("用户参数模板Json格式有误，请检查！");
                return;
              }
            }

            /* 如果接口类型不为http协议则状态处理模式为主动获取 node by zhl on 2018/9/6*/
            if(this.formModel.commtp!=='HTTP'){
              this.formModel.rcvpush='0';
            }

            if( this.id == "0") {
              this.addInfo();
            } else {
              this.updateInfo();
            }
          } else {
            this.$message.error("验证错误");
            return false;
          }
        })
      },
      async addInfo() {
        const res = await addIntfConf(paramsToFormData(this.formModel))
        if(res.rspcode==="00000"){
          this.$message.success('保存成功')
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
      },
      async updateInfo() {
        const res = await updateIntfConf(paramsToFormData(this.formModel))
        if (res.rspcode === "00000") {
          this.$message.success('保存成功')
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
      },
      async getInfo(uid) {
        const res = await getDetail(paramsToFormData({intfcode: uid}))
        if(res.rspcode==="00000"){
          /* 给Vue的Data赋值 */
          for(let p in this.formModel){
            if(res[p]){
              this.formModel[p]= res[p];
            }
          }
          this.formModel.chnlprmtpl=this.jsonFormat(this.formModel.chnlprmtpl);
          this.formModel.userprmtpl=this.jsonFormat(this.formModel.userprmtpl);
        }
      }
    }
  }
</script>.,

<style scoped>
  .collapse {
    background-color: #1ab394;
    border-radius: 4px;
    padding: 5px 10px;
    color: white;
    font-weight: 500;
  }

  >>> .el-dialog__body {
    padding-top: 0;
    padding-bottom: 0;
  }
  ::v-deep.el-form-item.foldLabel .el-form-item__label {
    white-space: pre-line; /*换行显示*/
    height: 32px;/*设置lable高度，与input高度一样*/
    line-height: 16px!important;/*设置行高为label高度的一半（有n行就是label高度的1/n）*/
  }
</style>
<style>
  .intfconf-ruleForm {
    max-height: 75vh;
    overflow: hidden;
    overflow-y: auto;
    padding-right: 10px;
  }
</style>
