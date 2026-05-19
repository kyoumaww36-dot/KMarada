import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';

const C = { bg:'#0a0a0c',card:'#111113',border:'#1e1e24',green:'#04d361',red:'#ff4d4d',cyan:'#00adb5',white:'#ffffff',gray:'#555555',yellow:'#ffaa00' };

export default function App() {
  const [dia, setDia] = useState(null);
  const [hist, setHist] = useState([]);
  const [gas, setGas] = useState('');
  const [cons, setCons] = useState('');
  const [kmAte, setKmAte] = useState('');
  const [kmC, setKmC] = useState('');
  const [val, setVal] = useState('');
  const [res, setRes] = useState(null);
  const [aba, setAba] = useState('calc');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const d = await AsyncStorage.getItem('dia');
      const h = await AsyncStorage.getItem('hist');
      if (d) { const p=JSON.parse(d); setDia(p); if(p.g) setGas(String(p.g)); if(p.c) setCons(String(p.c)); }
      if (h) setHist(JSON.parse(h));
    } catch(e) {}
  };

  const iniciar = async () => {
    const g=parseFloat(gas), c=parseFloat(cons);
    if (!g||!c) { Alert.alert('Atencao','Preencha gasolina e consumo!'); return; }
    if (dia) { Alert.alert('Turno ativo','Atualizar combustivel?',[{text:'Cancelar',style:'cancel'},{text:'Sim',onPress:async()=>{ const d={...dia,g,c}; await AsyncStorage.setItem('dia',JSON.stringify(d)); setDia(d); }}]); return; }
    const d={data:new Date().toLocaleDateString('pt-BR'),g,c,km:0,luc:0,corridas:[]};
    await AsyncStorage.setItem('dia',JSON.stringify(d));
    setDia(d);
    Alert.alert('Turno iniciado!','Boas corridas.');
  };

  const encerrar = async () => {
    if (!dia) { Alert.alert('Atencao','Nenhum turno ativo.'); return; }
    Alert.alert('Encerrar?',`${dia.data} - KM: ${dia.km.toFixed(1)} - Sobra: R$ ${dia.luc.toFixed(2)}`,[{text:'Cancelar',style:'cancel'},{text:'Encerrar',style:'destructive',onPress:async()=>{ const h=[...hist,dia]; await AsyncStorage.setItem('hist',JSON.stringify(h)); await AsyncStorage.removeItem('dia'); setHist(h); setDia(null); setRes(null); Alert.alert('Dia arquivado!',''); }}]);
  };

  const calcular = async () => {
    if (!dia) { Alert.alert('Atencao','Inicie o dia primeiro!'); return; }
    const a=parseFloat(kmAte)||0, k=parseFloat(kmC)||0, v=parseFloat(val)||0;
    const km=a+k;
    if (km<=0||v<=0) { Alert.alert('Atencao','Preencha KMs e Valor!'); return; }
    const custo=(km/dia.c)*dia.g, luc=v-custo, gkm=luc/km;
    const hora=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
    let ver='',tipo='';
    if (gkm>=2.0){ver='VALE MUITO A PENA!';tipo='pos';}
    else if(gkm>=1.2){ver='Vale a pena';tipo='pos';}
    else if(gkm>0){ver='Margem baixa!';tipo='av';}
    else{ver='NAO ACEITE! Prejuizo.';tipo='neg';}
    const nd={...dia,km:dia.km+km,luc:dia.luc+luc,corridas:[...dia.corridas,{km,v,luc,gkm,hora}]};
    await AsyncStorage.setItem('dia',JSON.stringify(nd));
    setDia(nd); setRes({ver,tipo,custo,luc,gkm,nd});
    setKmAte(''); setKmC(''); setVal('');
  };

  const tirarPrint = async () => {
    const {status} = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permissao negada','Permita acesso a galeria.'); return; }
    Alert.alert('Print','Funcao de captura sera ativada no APK final. Por enquanto preencha manualmente.');
  };

  const cor=(t)=>t==='pos'?C.green:t==='av'?C.yellow:C.red;
  const bgC=(t)=>t==='pos'?'rgba(4,211,97,0.08)':t==='av'?'rgba(255,170,0,0.08)':'rgba(255,77,77,0.08)';

  const S = StyleSheet.create({
    root:{flex:1,backgroundColor:C.bg},
    header:{paddingTop:50,paddingHorizontal:20,paddingBottom:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderBottomColor:C.border},
    scroll:{padding:16},
    row:{flexDirection:'row',gap:10,marginBottom:4},
    card:{backgroundColor:C.card,padding:16,borderRadius:14,marginTop:14,borderWidth:1,borderColor:C.border},
    cardTitle:{color:C.white,fontSize:15,fontWeight:'700',marginBottom:12},
    input:{backgroundColor:C.bg,color:C.white,padding:14,borderRadius:10,borderWidth:1,borderColor:C.border,marginTop:10,fontSize:15},
    btn:{flex:1,paddingVertical:14,borderRadius:10,alignItems:'center'},
    btnCalc:{backgroundColor:C.green,padding:16,borderRadius:10,alignItems:'center',marginTop:14},
    btnPrint:{backgroundColor:'#1a1a2e',padding:14,borderRadius:10,alignItems:'center',marginTop:10,borderWidth:1,borderColor:C.cyan},
    alerta:{padding:14,borderRadius:10,marginBottom:16,alignItems:'center'},
    grid:{flexDirection:'row',flexWrap:'wrap',gap:8},
    gridItem:{flex:1,minWidth:'45%',backgroundColor:C.bg,borderRadius:10,padding:12,borderWidth:1,borderColor:C.border},
    label:{color:C.gray,fontSize:11,fontWeight:'600',textTransform:'uppercase',marginBottom:4},
    val:{color:C.white,fontSize:16,fontWeight:'700'},
    div:{borderTopWidth:1,borderTopColor:C.border,marginVertical:14},
    half:{flex:1,backgroundColor:C.bg,borderRadius:10,padding:12,borderWidth:1,borderColor:C.border},
    linha:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:11,borderBottomWidth:1,borderBottomColor:C.border},
    cartao:{backgroundColor:C.bg,borderRadius:12,padding:14,marginTop:10,borderLeftWidth:3,borderLeftColor:C.cyan,borderWidth:1,borderColor:C.border},
    abas:{flexDirection:'row',backgroundColor:'#111113',marginHorizontal:16,marginTop:14,borderRadius:10,padding:4},
    aba:{flex:1,paddingVertical:10,alignItems:'center',borderRadius:8},
  });

  return (
    <View style={S.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <View style={S.header}>
        <Text style={{fontSize:26,fontWeight:'900',color:C.green}}>K<Text style={{color:C.white}}>Marada</Text></Text>
        <View style={{borderRadius:20,paddingHorizontal:10,paddingVertical:4,borderWidth:1,backgroundColor:dia?'rgba(4,211,97,0.1)':'rgba(255,255,255,0.04)',borderColor:dia?'rgba(4,211,97,0.3)':'#222'}}>
          <Text style={{color:dia?C.green:C.gray,fontSize:12,fontWeight:'600'}}>{dia?'● '+dia.data:'Sem turno'}</Text>
        </View>
      </View>
      <View style={S.abas}>
        {[['calc','Calcular'],['hist','Historico']].map(([id,label])=>(
          <TouchableOpacity key={id} style={[S.aba,aba===id&&{backgroundColor:'#1d1d22'}]} onPress={()=>setAba(id)}>
            <Text style={{color:aba===id?C.white:C.gray,fontWeight:'600',fontSize:14}}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView contentContainerStyle={S.scroll} showsVerticalScrollIndicator={false}>
        {aba==='calc'&&<>
          <View style={S.row}>
            <TouchableOpacity style={[S.btn,{borderWidth:1,borderColor:C.green}]} onPress={iniciar}><Text style={{color:C.green,fontWeight:'700'}}>Iniciar Dia</Text></TouchableOpacity>
            <TouchableOpacity style={[S.btn,{backgroundColor:C.red}]} onPress={encerrar}><Text style={{color:C.white,fontWeight:'700'}}>Encerrar Dia</Text></TouchableOpacity>
          </View>
          <View style={S.card}>
            <Text style={S.cardTitle}>Combustivel</Text>
            <TextInput style={S.input} placeholder="Preco da gasolina (Ex: 6.00)" placeholderTextColor="#444" keyboardType="decimal-pad" value={gas} onChangeText={setGas}/>
            <TextInput style={S.input} placeholder="KM por litro (Ex: 10.0)" placeholderTextColor="#444" keyboardType="decimal-pad" value={cons} onChangeText={setCons}/>
          </View>
          <View style={S.card}>
            <Text style={S.cardTitle}>Analisar Corrida</Text>
            <TouchableOpacity style={S.btnPrint} onPress={tirarPrint}><Text style={{color:C.cyan,fontWeight:'700',fontSize:15}}>Ler Tela (Print)</Text></TouchableOpacity>
            <TextInput style={S.input} placeholder="KM ate o passageiro" placeholderTextColor="#444" keyboardType="decimal-pad" value={kmAte} onChangeText={setKmAte}/>
            <TextInput style={S.input} placeholder="KM da corrida" placeholderTextColor="#444" keyboardType="decimal-pad" value={kmC} onChangeText={setKmC}/>
            <TextInput style={S.input} placeholder="Valor da corrida (R$)" placeholderTextColor="#444" keyboardType="decimal-pad" value={val} onChangeText={setVal}/>
            <TouchableOpacity style={S.btnCalc} onPress={calcular}><Text style={{color:'#000',fontWeight:'900',fontSize:17}}>Vale a Pena?</Text></TouchableOpacity>
          </View>
          {res&&<View style={S.card}>
            <View style={[S.alerta,{backgroundColor:bgC(res.tipo)}]}><Text style={{fontSize:18,fontWeight:'800',color:cor(res.tipo),textAlign:'center'}}>{res.ver}</Text></View>
            <View style={S.grid}>
              <View style={S.gridItem}><Text style={S.label}>Custo Combustivel</Text><Text style={S.val}>R$ {res.custo.toFixed(2)}</Text></View>
              <View style={S.gridItem}><Text style={S.label}>Sobra Liquida</Text><Text style={[S.val,{color:res.luc>=0?C.green:C.red}]}>R$ {res.luc.toFixed(2)}</Text></View>
              <View style={S.gridItem}><Text style={S.label}>Ganho por KM</Text><Text style={S.val}>R$ {res.gkm.toFixed(2)}/km</Text></View>
              <View style={S.gridItem}><Text style={S.label}>Media do Turno</Text><Text style={S.val}>R$ {(res.nd.luc/res.nd.km).toFixed(2)}/km</Text></View>
            </View>
            <View style={S.div}/>
            <Text style={[S.label,{marginBottom:10}]}>Acumulado do Turno</Text>
            <View style={{flexDirection:'row',gap:8}}>
              <View style={S.half}><Text style={S.label}>KM Total</Text><Text style={S.val}>{res.nd.km.toFixed(1)} km</Text></View>
              <View style={S.half}><Text style={S.label}>Lucro Total</Text><Text style={[S.val,{color:C.green}]}>R$ {res.nd.luc.toFixed(2)}</Text></View>
            </View>
          </View>}
          {dia&&dia.corridas.length>0&&<View style={S.card}>
            <Text style={S.cardTitle}>Corridas do Turno</Text>
            {[...dia.corridas].reverse().map((c,i)=>(
              <View key={i} style={S.linha}>
                <Text style={{color:C.gray,fontSize:12}}>{c.hora}</Text>
                <Text style={{color:'#ccc',fontSize:13,fontWeight:'600'}}>{c.km.toFixed(1)} km</Text>
                <Text style={{color:'#444',fontSize:12}}>{c.gkm.toFixed(2)}/km</Text>
                <Text style={{fontSize:13,fontWeight:'700',color:c.luc>=0?C.green:C.red}}>R$ {c.luc.toFixed(2)}</Text>
              </View>
            ))}
          </View>}
        </>}
        {aba==='hist'&&<View style={S.card}>
          <Text style={S.cardTitle}>Dias Anteriores</Text>
          {hist.length===0?<Text style={{color:C.gray,textAlign:'center',marginTop:10}}>Nenhum dia fechado ainda.</Text>
          :[...hist].reverse().map((d,i)=>{
            const med=d.km>0?d.luc/d.km:0;
            return(<View key={i} style={S.cartao}>
              <Text style={{color:C.cyan,fontWeight:'700',fontSize:14,marginBottom:10}}>{'Turno #'+(hist.length-i)+' - '+d.data}</Text>
              <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                <View style={{alignItems:'center'}}><Text style={S.label}>KM</Text><Text style={S.val}>{d.km.toFixed(1)}</Text></View>
                <View style={{alignItems:'center'}}><Text style={S.label}>Sobra</Text><Text style={[S.val,{color:d.luc>=0?C.green:C.red}]}>R$ {d.luc.toFixed(2)}</Text></View>
                <View style={{alignItems:'center'}}><Text style={S.label}>Media</Text><Text style={[S.val,{color:C.cyan}]}>{med.toFixed(2)}/km</Text></View>
              </View>
            </View>);
          })}
        </View>}
        <View style={{height:30}}/>
      </ScrollView>
    </View>
  );
}
