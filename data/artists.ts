
import { Artist } from '../types';

export const artists: Artist[] = [
  {
    id: "rin",
    name: "RIN",
    genre: "J-POP",
    basePrices: [100, 102, 104, 103, 105, 107, 110],
    initialEvents: [
      {
        category: 'SNS',
        headline: "TikTokでダンス動画が世界規模で拡散",
        description: "新曲のサビ部分を使用したダンスチャレンジが、海外の有名インフルエンサーに取り上げられ、1週間で関連動画が5万件を突破。若年層の認知度が急拡大しています。"
      },
      {
        category: 'CHART',
        headline: "Instagramフォロワー数が10万人を突破",
        description: "ビジュアルワークの刷新と積極的なライブ配信が功を奏し、コアファン層が強固に。エンゲージメント率が業界平均の3倍を記録し、ブランド価値が高まっています。"
      }
    ],
    description: "透明感のある歌声と卓越したダンスパフォーマンスが武器の次世代歌姫。SNSでの拡散力が強み。",
    image: "https://picsum.photos/seed/rin/400/300",
    profile: {
      location: "東京都",
      yearsActive: 2,
      phase: "成長初期",
      monthlyPlays: 45000,
      followers: 120000
    }
  },
  {
    id: "neon_lamp",
    name: "NEON LAMP",
    genre: "Rock",
    basePrices: [120, 118, 119, 122, 125, 130, 135],
    initialEvents: [
      {
        category: 'EVENT',
        headline: "国内最大級のロックフェスにメインステージでの出演が内定",
        description: "昨年の動員実績とストリーミングの伸びが評価され、異例の速さでメインステージへの昇格が決定。音楽業界関係者からの注目度も最高潮に達しています。"
      },
      {
        category: 'MARKET',
        headline: "Zeppツアー全公演が一般発売開始1分で完売",
        description: "チケットの二次流通価格が高騰するほどの熱狂ぶり。ライブ動員力の証明は、中長期的な収益の安定性を示す強力なバイサインとなっています。"
      }
    ],
    description: "エッジの効いたギターリフと哲学的な歌詞が支持を集める3ピースロックバンド。",
    image: "https://picsum.photos/seed/neon/400/300",
    profile: {
      location: "大阪府",
      yearsActive: 5,
      phase: "拡大期",
      monthlyPlays: 85000,
      followers: 45000
    }
  },
  {
    id: "kai",
    name: "KAI",
    genre: "HipHop",
    basePrices: [80, 95, 110, 90, 85, 100, 92],
    initialEvents: [
      {
        category: 'MARKET',
        headline: "ストリートでのゲリラライブに警察が出動する騒ぎに",
        description: "SNSでの告知からわずか30分で1000人以上の若者が集結。圧倒的なカリスマ性と、既存の枠に収まらない活動スタイルがバイラル化しています。"
      },
      {
        category: 'RELEASE',
        headline: "USの有名ラッパーとのコラボレーション楽曲の制作を発表",
        description: "国境を越えた評価の兆し。グローバルチャートへのランクインも視野に入り、アーティストとしてのポテンシャルが再評価されています。"
      }
    ],
    description: "独自のフローと鋭いリリックでストリートの若者から絶大な支持を得る新進気鋭のラッパー。",
    image: "https://picsum.photos/seed/kai/400/300",
    profile: {
      location: "神奈川県",
      yearsActive: 1,
      phase: "成長初期",
      monthlyPlays: 32000,
      followers: 15000
    }
  },
  {
    id: "404p",
    name: "404P",
    genre: "Vocaloid",
    basePrices: [60, 75, 95, 120, 90, 85, 88],
    initialEvents: [
      {
        category: 'SNS',
        headline: "動画投稿サイトでUGC（二次創作）が爆発的に増加",
        description: "独特のサウンドメイクがクリエイターの創作意欲を刺激。歌ってみた、踊ってみた動画が1万件を超え、非認知層へのリーチが加速しています。"
      },
      {
        category: 'CHART',
        headline: "ビルボードの新人チャートで1位を獲得",
        description: "ストリーミング指標が特に高く、デジタルネイティブ世代からの圧倒的な支持が数字として現れました。急激な価格高騰後の調整局面を迎えています。"
      }
    ],
    description: "顔出し一切なしのボカロP兼プロデューサー。予測不能なサウンド展開が特徴。",
    image: "https://picsum.photos/seed/404/400/300",
    profile: {
      location: "不明",
      yearsActive: 3,
      phase: "拡大期",
      monthlyPlays: 210000,
      followers: 88000
    }
  },
  {
    id: "aoi_mizuno",
    name: "Aoi Mizuno",
    genre: "Instrumental",
    basePrices: [50, 51, 52, 54, 56, 58, 60],
    initialEvents: [
      {
        category: 'MARKET',
        headline: "大手コーヒーチェーンの公式BGMに採用決定",
        description: "癒やしのサウンドが店舗空間に最適と判断。安定した著作権収益が見込まれ、長期投資家からの買い注文が静かに集まり始めています。"
      },
      {
        category: 'RELEASE',
        headline: "瞑想・快眠アプリとの独占ライセンス契約を締結",
        description: "サブスクリプション型の収益モデルが確立。突発的なバズはないものの、ボラティリティの低い安定した資産形成が可能な銘柄として評価されています。"
      }
    ],
    description: "現代の忙しい人々に寄り添うアンビエント・ジャズ・ピアニスト。安定した収益性が魅力。",
    image: "https://picsum.photos/seed/aoi/400/300",
    profile: {
      location: "京都府",
      yearsActive: 8,
      phase: "安定期",
      monthlyPlays: 15000,
      followers: 5000
    }
  },
  {
    id: "lumina",
    name: "LUMINA",
    genre: "Idol",
    basePrices: [150, 152, 151, 153, 155, 158, 160],
    initialEvents: [
      {
        category: 'EVENT',
        headline: "結成1周年記念のファンミーティングで新プロジェクト始動",
        description: "熱狂的なファン（ガチ恋勢）による限定グッズの完売が相次ぐ。LTV（顧客生涯価値）が極めて高く、イベント毎のスパイクが期待できる銘柄です。"
      },
      {
        category: 'CHART',
        headline: "公式ファンクラブの有料会員数が2万人を突破",
        description: "サブスクリプション収益の基盤が拡大。アイドルシーンの競争は激しいものの、強固なコミュニティ形成により、下値が限定的な状況が続いています。"
      }
    ],
    description: "『光』をコンセプトにした次世代型セルフプロデュースアイドルグループ。高いファンエンゲージメントが強み。",
    image: "https://picsum.photos/seed/lumina/400/300",
    profile: {
      location: "愛知県",
      yearsActive: 1,
      phase: "成長初期",
      monthlyPlays: 5000,
      followers: 20000
    }
  }
];
