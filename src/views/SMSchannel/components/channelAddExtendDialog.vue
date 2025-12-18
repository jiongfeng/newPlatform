<template>
  <el-dialog
    :title="id === '0' ? '增加' : '编辑'"
    :visible="visible"
    custom-class="addExtend"
    @close="close">
    <el-form :model="addModel" :rules="addrules" ref="addModel" label-width="100px">
      <el-row>
        <el-col :span="12">
          <el-form-item label="短信账号" prop="custno">
            <el-select v-model="addModel.custno" filterable clearable placeholder="请选择" style="width: 90%">
              <el-option
                v-for="item in showModel.chnlsrvCustomerListOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
                :disabled="item.disabled">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="平台扩展" prop="extno">
            <el-input type="input" v-model="addModel.extno" maxlength="10" placeholder="*为所有平台扩展"
                      style="width: 90%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="addsubmitForm('addModel')">保存</el-button>
    </template>
  </el-dialog>
</template>

<script>
  import {getCustNoList} from "@/utils/commonRequests";

  export default {
    name: "channel-add-extend-dialog",
    props: ['visible','id','chnlsrvnolst','index'],
    watch: {
      async visible(value, oldValue) {
        if (value) {
          await this.GetCustNoList()
          this.chnllst = this.chnlsrvnolst

          this.$nextTick(async () => {
            await this.$refs.addModel.resetFields()
          })

          if (this.id != '0') {
            await this.getChnlsrvCustomerListOptions(this.id.custno)
            this.addModel.custno = this.id.custno;
            this.addModel.extno = this.id.extno;
            this.addModel.type = 'update'
            this.extrIndex = this.index;
          } else {
            await this.getChnlsrvCustomerListOptions()
            this.extrIndex = this.index+1
            this.addModel.type = 'add'
          }
        }
      }
    },
    data() {
      return {
        extrIndex: 0,
        dialog_title: '',
        chnllst: [],
        addModel: {// 自定义平台扩展 add by wg 2020/7/20
          type: '',
          custno: '',
          extno: '',
          lasttime: ''
        },
        showModel: {
          chnlsrvCustomerListOptions: [],
          customerListOptions: []
        },
        addrules: {// 自定义平台扩展 add by wg 2020/7/20
          custno: [
            {required: true, message: '请选择短信账号', trigger: 'change'}, // 下拉框用change触发 edit by sys 20201010
            {
              message: '短信账号重复,请重新选择！',
              validator: this.custnoValidator, trigger: 'change'
            },
          ],
          extno: [
            {required: true, message: '请输入平台扩展号', trigger: 'blur'},
            {pattern: /^(\d{1,10}|\*)$/, message: '必须由数字或*组成', trigger: 'blur'},
            {min: 1, max: 10, message: '1-10位', trigger: 'blur'},
            {
              validator: this.extnoValidator, trigger: 'blur'
            },
          ],
        },
      }
    },
    methods: {
      /* 关闭弹窗事件 */
      close() {
        this.$emit("update:visible", false);
      },
      // 新增保存自定义平台扩展
      addsubmitForm(formName) {
        let that = this;
        // 先表单验证 再判断*
        this.$refs[formName].validate((valid) => {
          if (valid) {
            // 确认框修改
            if (this.addModel.extno == '*') {
              that.$emit('update:visible', false)
              that.$confirm('注意，平台扩展号设置为*将清除其它平台号，是否确定清除？', '提示', {
                confirmButtonText: '清除',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(function(){
                that.chnllst = [];
                // 浅拷贝 add by sys 20201010
                let item = {};
                for (let i in that.addModel) {
                  item[i] = that.addModel[i];
                }
                that.chnllst.push(item);
                // that.showModel.isEditChnlsrv = true; // 变化了显示自定义平台扩展保存提示 add by sys 20201019
                that.$emit('successful', that.chnllst)
                // that.isneedrouteCheck = true; // 平台自定义扩展变动，自动勾选 add by wg 2020/8/17
                // that.formModel.isneedopmoroute='1';// 平台自定义扩展变动，同步上行路由 add by wg 2020/8/17
              }).catch(function() {
                that.$emit('update:visible', true)
              });
            } else {
              if (that.addModel.type == 'add') {
                // 表单验证放到addrules里面 del by sys 20201010
                // 浅拷贝 add by sys 20201010
                let item = {};
                for (let i in that.addModel) {
                  item[i] = that.addModel[i];
                }
                that.chnllst.push(item);
              } else {
                if(that.addModel.extno != '*'){
                  let index =  that.extrIndex;
                  that.chnllst[index].custno = that.addModel.custno ;
                  that.chnllst[index].extno= that.addModel.extno ;
                }
              }

              // that.showModel.isEditChnlsrv = true; // 变化了显示自定义平台扩展保存提示 add by sys 20201019
              // that.isneedrouteCheck = true; // 平台自定义扩展变动，自动勾选 add by wg 2020/8/17
              // that.formModel.isneedopmoroute='1';// 平台自定义扩展变动，同步上行路由 add by wg 2020/8/17
              that.$emit('update:visible', false)
              that.$emit('successful', that.chnllst)
            }
          }
        })
      },

      /* 获取客户列表 */
      async GetCustNoList() {
        const list = await getCustNoList()
        this.showModel.customerListOptions = list
      },
      getChnlsrvCustomerListOptions(custno) {
        let that = this;
        // 已存在的置灰，加上label
        this.showModel.chnlsrvCustomerListOptions = this.showModel.customerListOptions.map(function (value, index) {
          for (let i in that.chnllst) {
            if (that.chnllst[i].custno == value.value && custno != value.value) {
              // 浅拷贝
              let item = {};
              for (let j in value) {
                item[j] = value[j];
              }
              item.disabled = true;
              item.label += '（已存在平台扩展）';
              return item;
            }
          }
          return value;
        })
      }
    }
  }
</script>

<style scoped>

</style>
