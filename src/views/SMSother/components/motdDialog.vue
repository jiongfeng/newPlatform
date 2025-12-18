<template>
  <el-dialog :title="detailModel.type === 'add' ? '新增退订代码' : detailModel.type === 'update' ? '编辑退订代码' : '浏览退订代码'"
             :visible="visible"
             @close="close"
             width="50%"
             :close-on-click-modal="false"
             top="15vh">
    <!-- 表单内容 -->
    <el-form :model="detailModel"
             :rules="rules"
             ref="detailModel"
             label-width="120px"
             class="showform"
             v-loading="showModel.loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="退订代码"
                        prop="cont">
            <el-input v-model="detailModel.cont"
                      :disabled="detailModel.type !== 'add'"
                      size="small"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="退订名称"
                        prop="cdnm">
            <el-input v-model="detailModel.cdnm"
                      :disabled="detailModel.type !== 'add'"
                      size="small"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="归属机构"
                        prop="deptid">
            <!-- <el-select class="showSelector"
                       clearable
                       filterable
                       placeholder="请选择"
                       remote
                       size="small"
                       :disabled="detailModel.type == 'readOnly'"
                       style="width: 100%;"
                       v-model="detailModel.deptid">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in branchList">
              </el-option>
            </el-select> -->
            <treeselect :options="datalist"
                        :normalizer="normalizer"
                        style="font-size: 12px;"
                        placeholder="请选择发送机构"
                        noChildrenText="没有数据了"
                        :disabled="detailModel.type == 'readOnly'"
                        noOptionsText="没有数据"
                        noResultsText="没有搜索结果"
                        v-model="detailModel.deptid" />
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="模板编号列表"
                        prop="tplnolst">
            <el-select @change="tplnoChange"
                       filterable
                       multiple
                       size="small"
                       placeholder="请选择"
                       style="width:100%"
                       :disabled="detailModel.type == 'readOnly'"
                       v-model="detailModel.tplnolst">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in tplnoOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
        <el-col :span="12">
          <el-form-item label="业务渠道"
                        prop="bcode">
            <el-select v-model="detailModel.bcode"
                       filterable
                       multiple
                       clearable
                       @change="bcodelistChange"
                       size="small"
                       :disabled="detailModel.type == 'readOnly'"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in inchnlLists"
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
          <el-form-item label="系统渠道"
                        prop="inchnl">
            <el-select multiple
                       clearable
                       filterable
                       placeholder="请选择"
                       style="width: 100%;"
                       size="small"
                       :disabled="detailModel.type == 'readOnly'"
                       v-model="detailModel.inchnl"
                       @change="inchnllistChange">
              <el-option :key="item.value"
                         :label="item.label"
                         :value="item.value"
                         v-for="item in showModel.minChnlListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="退订通道"
                        prop="chnlno">
            <el-select multiple
                       clearable
                       filterable
                       placeholder="请选择"
                       style="width: 100%;"
                       size="small"
                       :disabled="detailModel.type == 'readOnly'"
                       v-model="detailModel.chnlno"
                       @change="chnlnolistChange">
              <el-option :key="item.value + index"
                         :label="item.label"
                         :value="item.value"
                         v-for="(item, index) in showModel.chnlnoListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>

      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态"
                        prop="state">
            <el-radio-group v-model="detailModel.state"
                            :disabled="detailModel.type == 'readOnly'">
              <el-radio label="0">启用</el-radio>
              <el-radio label="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注"
                        prop="remark"
                        style="width: 100%;">
            <el-input type="textarea"
                      size="small"
                      :disabled="detailModel.type == 'readOnly'"
                      v-model="detailModel.remark"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('detailModel')"
                 v-if="detailModel.type == 'add'"
                 :disabled="showModel.loading">重置</el-button>
      <el-button type="primary"
                 @click="submitForm('detailModel')"
                 v-if="detailModel.type != 'readOnly'"
                 :disabled="showModel.loading">保存</el-button>
      <el-button type="primary"
                 @click="detailModel.type = 'update'"
                 v-if="detailModel.type == 'readOnly'"
                 :disabled="showModel.loading">编辑</el-button>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

  <script>
import { addInfo, UpdeInfo, motdGetdetail } from "@/api/RValdTime";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getinchList, getChnlNoLst } from "@/api/commonApi";
import { getlst } from "@/api/Busscode"
import { getBconttplList } from "@/api/smssending"
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"
import { getEntpList } from "@/api/account";

export default {
  name: "motd-dialog",
  components: { Treeselect },
  props: {
    // 弹框的id
    id: {
      type: String,
      default () {
        return "0";
      },
    },
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    branchList: {
      type: Array,
      default () {
        return "";
      },
    }
  },
  watch: {
    // 弹框显示、关闭时的操作
    async visible (value, oldVal) {
      if (value) {
        await this.$nextTick();
        this.$refs.detailModel.resetFields();
        this.datalist = [
          {
            id: '0',
            label: '所有机构',
            children: []
          }
        ]
        await this.getEntpNo()
        await this.getEntpList()
        await this.GetChnlNoLst();
        if (this.id != "0") {
          // 详情
          this.detailModel.type = 'readOnly';
          this.getInfo(this.id);
        } else {
          await this.resetForm('detailModel')
          this.detailModel.type = 'add';
        }
        await this.getinchList()
        await this.inchnlList()
        await this.getTplNoList()
      }
    },
  },
  data () {
    return {
      detailModel: {
        id: '0',
        cdnm: '',
        cont: '',
        prdtid: '*',
        inchnl: ['*'], // 系统渠道 add by fqf 20210419
        // custno: '*',     //去掉短信账号，不传  edit by wcy 20230315
        state: '0',
        remark: '',
        type: '',
        deptid: '*', //机构
        bcode: ['*'],
        tplnolst: [], // 模版列表 多选 add by zzw 20230726
        chnlno: ['*'],
      },
      inchnlLists: [],
      rules: {
        cdnm: [
          { min: 1, max: 40, message: '请输入1~40个字符', trigger: 'blur' },
          { required: true, message: '请输入退订名称', trigger: 'blur' },
        ],
        deptid: [
          { required: true, message: '请选择归属机构', trigger: 'change' }
        ],
        inchnl: [
          { required: true, message: '请选择系统渠道', trigger: 'change' }
        ],
        bcode: [
          { required: true, message: '请选择业务渠道', trigger: 'change' }
        ],
        // tplnolst: [
        //   { required: true, message: '请选择模板编号列表', trigger: 'change' }
        // ],
        cont: [
          { required: true, message: '请输入退订名称', trigger: 'blur' },
          { min: 1, max: 20, message: '请输入1~20个字符', trigger: 'blur' },
        ],
        remark: [
          { min: 0, max: 60, message: '请输入1~60个字符', trigger: 'blur' }
        ]
      },
      showModel: {
        provinceOptions: [],
        Check: false,
        loading: false, // 弹框是否加载中
        minChnlListOptions: [],
        chnlnoListOptions: [{value: "*", label: "*-所有通道"}],
      },
      legalentpList: [],
      tplnoOptions: [{ value: "*", label: "*-所有模板" }],
      datalist: [{
        id: '0',
        label: '所有机构',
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

  mounted () {
  },

  methods: {
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    inchnllistChange (data) {
      let index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.detailModel.inchnl = ["*"];
      }
    },
    chnlnolistChange (data) {
      let index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.showModel.chnlno = ["*"];
      }
        // this.detailModel.chnlno = this.showModel.chnlno.join(','); // 通道改为多选 add by sys 20211013
    },
    bcodelistChange (data) {
      let index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.detailModel.bcode = ["*"];
      }
    },
    /* 获取归属机构 add by zhy 20230718 */
    // async getEntpList () {
    //   this.legalentpList = await getEntpNoLst();
    // },
    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then(res => {
        this.showModel.minChnlListOptions = [{ value: "*", label: "*-所有渠道" }]
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = `${item.inchnl} - ${item.inchnlnm}`
          this.showModel.minChnlListOptions.push(item)
        })
      })
    },
    //获取通道列表
    async GetChnlNoLst () {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.showModel.chnlnoListOptions.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          servno: res.data[i].servno
        });
      }
    },
    // 提交表单
    async submitForm (formName) {
      // 组件自带的表单验证
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (!valid) {
        this.$message.error("验证错误！");
      } else {
        if (this.detailModel.type == "add") {
          await this.addInfo();
        } else {
          await this.updateInfos();
        }
      }
    },
    //新增 add by zhy 20230720
    addInfo () {
      let params = {}
      params.id = this.detailModel.id
      params.cdnm = this.detailModel.cdnm
      params.cont = this.detailModel.cont
      params.inchnl = this.detailModel.inchnl.join(',');
      params.bcode = this.detailModel.bcode.join(',');
      params.chnlno = this.detailModel.chnlno.join(',');
      params.state = this.detailModel.state
      params.remark = this.detailModel.remark
      params.deptid = this.detailModel.deptid
      params.type = this.detailModel.type
      // params.tplnolst = this.detailModel.tplnolst.join(',')
      params.prdtid = '*'
      addInfo(params).then(res => {
        if (res.rspcode === "00000") {
          /* 提示成功 ，跳转页面*/
          this.$message.success('保存成功');
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
      })
    },

    //获取详情 add by zhy 20230720
    getInfo (data) {
      this.showModel.loading = true
      motdGetdetail({ id: data }).then(res => {
        this.detailModel.id = res.id
        this.detailModel.cdnm = res.cdnm
        this.detailModel.cont = res.cont
        this.detailModel.prdtid = res.prdtid
        if (res.inchnl.includes('*')) {
          this.detailModel.inchnl = ['*']
        } else {
          this.detailModel.inchnl = []
          const strArr = res.inchnl.split(',');
          this.detailModel.inchnl.push(...strArr);
        }
        if (res.bcode.includes('*')) {
          this.detailModel.bcode = ['*']
        } else {
          this.detailModel.bcode = []
          const strArr = res.bcode.split(',');
          this.detailModel.bcode.push(...strArr);
        }
        if (res.chnlno.includes('*')) {
          this.detailModel.chnlno = ['*']
        } else {
          this.detailModel.chnlno = []
          const strArr = res.chnlno.split(',');
          this.detailModel.chnlno.push(...strArr);
        }
        // if (res.tplnolst.includes('*')) {
        //   this.detailModel.tplnolst = ['*']
        // } else {
        //   this.detailModel.tplnolst = [];
        //   // 使用 trim() 方法去除头部和尾部空格，并拆分成数组
        //   const newarr = res.tplnolst.trim().split(',');
        //   // 使用 filter() 方法过滤空字符串元素
        //   const filteredArr = newarr.filter(item => item !== '');
        //   this.detailModel.tplnolst.push(...filteredArr);
        // }


        // if (this.showModel.chnlnoListOptions.length > 0) {
        //   for (var i = 0; i < this.showModel.chnlnoListOptions.length; i++) {
        //     if (res.chnlno == this.showModel.chnlnoListOptions[i].value) {
        //       this.detailModel.chnlno = res.chnlno + '-' + this.showModel.chnlnoListOptions[i].servno;
        //     }
        //   }
        // }

        this.detailModel.state = res.state
        this.detailModel.remark = res.remark
        this.detailModel.deptid = res.deptid
        this.showModel.loading = false;
      })
    },
    //更新详情 add by zhy 20230720
    updateInfos () {
      let params = {}
      params.id = this.detailModel.id
      params.cdnm = this.detailModel.cdnm
      params.cont = this.detailModel.cont
      params.inchnl = this.detailModel.inchnl.join(',');
      params.bcode = this.detailModel.bcode.join(',');
      params.chnlno = this.detailModel.chnlno.join(',');
      params.state = this.detailModel.state
      params.remark = this.detailModel.remark
      params.deptid = this.detailModel.deptid
      params.type = this.detailModel.type
      // params.tplnolst = this.detailModel.tplnolst.join(',')
      params.prdtid = '*'
      UpdeInfo(params).then(res => {
        if (res.rspcode === "00000") {
          /* 提示成功 ，跳转页面*/
          this.$message.success('保存成功');
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
        // else {
        //   /* 弹出框提示错误 */
        //   this.$message.error(res.rspmsg);
        // }
      })
    },
    // 重置form
    resetForm (formName) {
      if (this.$refs[formName]) {
        this.showModel.entpList = [];
        this.$refs[formName].resetFields();
      }
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList () {
      getlst().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.bcode
          item.label = `${item.bcode} - ${item.bcodenm}`
        })
        this.inchnlLists = res.data
        this.inchnlLists.unshift({ value: "*", label: "*-所有业务渠道" })
      })
    },
    /* 获取用户的短信模板 add by zzw 20230726*/
    getTplNoList () {
      getBconttplList().then(rsp => {
        if (rsp.rspcode === "00000") {
          var data = rsp.data;
          this.tplnoOptions = [{ value: "*", label: "*-所有模板" }];
          for (var i = 0; i < data.length; i++) {
            if (data[i].ftpl != 2) {
              if (data[i].state === "0") {
                this.tplnoOptions.push({
                  value: data[i].tplno,
                  label: data[i].tplno + "-" + data[i].tplnm
                })
              } else {
                this.tplnoOptions.push({
                  value: data[i].tplno,
                  label: data[i].tplno + "-" + data[i].tplnm + "(已停用)"
                })
              }
            }
          }
        }
      })
    },
    /* 短信模板变化 */
    tplnoChange (data) {
      var index = data.indexOf("*");         //找出“*”所在的索引
      if (index > -1 && data.length > 1) {         //若有“*”，则删除数组中的其他元素
        this.detailModel.tplnolst = ["*"];
      }

      /* 模板列表数量不能超过 30个 node by zhl on 2018.8.21 */
      var list = data.join(',');//定义一个变量，存放data数据，用逗号分隔 note by zhl
      //如果模板编号长度大于239 就报错 note by zhl
      if (list.length > 239) {
        this.detailModel.tplnolst = this.detailModel.tplnolst.slice(0, 30); //选取30个模板编号
        this.$message.error("模板编号列表数量，最多可为30个！");
      }
    },
    /* 获取发送机构 add by zhy 20230718 */
    async getEntpList () {
      // this.showModel.customerOptions = await getEntpNoLst();
      // this.showModel.customerOptions.unshift({ label: '不限制', value: '*' })
      await getEntpList().then(res => {
        this.showModel.loading = true
        const matchingItems = []
        if (this.id == "0") {
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            if (item.status == '0') {
              if (this.datalist[1].entpid == item.pentpno || !item.pentpno && this.datalist[1].entpid !== item.entpid) {
                item.children = []
                item.id = item.entpid
                item.label = item.entpid + '-' + item.entpname
                this.datalist[1].children.push(item)
              } else {
                matchingItems.push(item)
              }
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            for (let ex = 0; ex < this.datalist[1].children.length; ex++) {
              const el = this.datalist[1].children[ex]
              if (el.entpid == item.pentpno && el.status == '0') {
                item.children = []
                item.id = item.entpid
                item.label = item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        } else {
          const matchingItems = []
          for (let index = 0; index < res.data.length; index++) {
            const item = res.data[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            if (this.datalist[1].entpid == item.pentpno || !item.pentpno && this.datalist[1].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = status + item.entpid + '-' + item.entpname
              this.datalist[1].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
          for (let index = 0; index < matchingItems.length; index++) {
            const item = matchingItems[index]
            let status = ''
            if (item.status == '0') {
              status = ''
            } else {
              status = '(已停用)'
            }
            for (let ex = 0; ex < this.datalist[1].children.length; ex++) {
              const el = this.datalist[1].children[ex]
              if (el.entpid == item.pentpno) {
                item.children = []
                item.id = item.entpid
                item.label = status + item.entpid + '-' + item.entpname
                el.children.push(item)
              }
            }
          }
        }
        this.showModel.loading = false
      })
    },
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        let data = res.data
        let list = []
        data.unshift({ entpid: '*', entpname: '所有机构', entptype: '0', pentpid: '' })

        for (var i = 0; i < data.length; i++) {
          list.push(
            {
              label: data[i].entpid + '-' + data[i].entpname,
              children: [],
              entpid: data[i].entpid,
            }
          )
        }
        this.datalist = list
      })
    },
  }
};
</script>

  <style scoped>
>>> .el-dialog__body {
  padding-top: 0;
}

/* showform展示用的 */
/* 标签去除间距 */
>>> .showform .el-form-item .error-tip {
  position: absolute;
  right: 6px;
  top: 0;
  transition: 0.2s;
}

>>> .showform
  .el-form-item.is-error
  .el-form-item__content
  .el-select
  + .error-tip.sele {
  right: 29px;
}

>>> .showform .el-form-item.is-error .error-tip {
  color: #f74439;
}

>>> .showform
  .el-form-item.is-error
  .el-form-item__content
  .el-select
  + .error-tip {
  right: 26px;
}

@media screen and (min-width: 1201px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}

@media screen and (max-width: 1600px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}

@media screen and (max-width: 1300px) {
  >>> .tabStyle {
    max-height: 100vh;
    overflow-y: auto;
  }
}
</style>
