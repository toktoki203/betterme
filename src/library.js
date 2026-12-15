/* BetterMe Exercise Library & Rules V2 (42 Kit exercises + 12 Calisthenics/Gym V-Taper exercises)
 * Works in browser (window.BM_LIB) and Node (module.exports). */
(function (root) {
  const EXERCISES = [
  {
    "id": "squat",
    "name_vi": "Squat không tạ",
    "name_en": "Air squat",
    "primary_muscles": [
      "quads"
    ],
    "secondary_muscles": [
      "glutes",
      "core"
    ],
    "equipment_all": [],
    "movement_pattern": "squat",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Đứng vững cả bàn chân, mũi chân hơi mở theo tư thế tự nhiên",
      "Hạ hông xuống giữa hai chân, gối hướng theo mũi chân",
      "Đạp sàn đứng lên, giữ thân ổn định"
    ],
    "mistakes_vi": "Nhấc gót, gối sụp vào trong",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/squat/v1/m/plate.webp",
      "poster": "./media/squat/v1/m/poster.webp",
      "video": "./media/squat/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "chair_squat",
      "goblet",
      "leg_press"
    ]
  },
  {
    "id": "chair_squat",
    "name_vi": "Đứng lên từ ghế",
    "name_en": "Chair sit to stand",
    "primary_muscles": [
      "quads"
    ],
    "secondary_muscles": [
      "glutes"
    ],
    "equipment_all": [
      "chair"
    ],
    "movement_pattern": "squat",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Ngồi sát mép ghế chắc kê sát tường, bàn chân đặt phẳng",
      "Nghiêng thân nhẹ, ấn chân xuống để đứng thẳng",
      "Đưa hông về sau, ngồi lại chậm rãi"
    ],
    "mistakes_vi": "Thả rơi người xuống ghế",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/chair_squat/v1/m/plate.webp",
      "poster": "./media/chair_squat/v1/m/poster.webp",
      "video": "./media/chair_squat/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "squat",
      "goblet",
      "leg_press"
    ]
  },
  {
    "id": "goblet",
    "name_vi": "Squat ôm tạ",
    "name_en": "Goblet squat",
    "primary_muscles": [
      "quads"
    ],
    "secondary_muscles": [
      "glutes",
      "core"
    ],
    "equipment_all": [
      "db"
    ],
    "movement_pattern": "squat",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng hai chân rộng vừa, ôm một tạ đơn trước ngực bằng hai tay",
      "Gập gối và hông, hạ đến độ sâu còn kiểm soát",
      "Đẩy sàn, nâng vai và hông cùng lúc"
    ],
    "mistakes_vi": "Để tạ rời xa thân",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/goblet/v1/m/plate.webp",
      "poster": "./media/goblet/v1/m/poster.webp",
      "video": "./media/goblet/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "squat",
      "chair_squat",
      "leg_press"
    ]
  },
  {
    "id": "leg_press",
    "name_vi": "Đạp chân máy",
    "name_en": "Leg press",
    "primary_muscles": [
      "quads"
    ],
    "secondary_muscles": [
      "glutes"
    ],
    "equipment_all": [
      "leg_press"
    ],
    "movement_pattern": "squat",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Tựa lưng và chậu vào đệm, chân trên bàn đạp, gối còn hơi mềm",
      "Hạ bàn đạp đến trước khi chậu cuộn lên",
      "Ấn đều hai chân để đẩy bàn đạp ra"
    ],
    "mistakes_vi": "Khóa gối mạnh, nhấc chậu",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/leg_press/v1/m/plate.webp",
      "poster": "./media/leg_press/v1/m/poster.webp",
      "video": "./media/leg_press/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "squat",
      "chair_squat",
      "goblet"
    ]
  },
  {
    "id": "reverse_lunge",
    "name_vi": "Chùng chân lùi",
    "name_en": "Reverse lunge",
    "primary_muscles": [
      "quads"
    ],
    "secondary_muscles": [
      "glutes",
      "core"
    ],
    "equipment_all": [],
    "movement_pattern": "lunge",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": true,
    "phase_vi": [
      "Đứng thẳng, hai chân rộng bằng hông",
      "Lùi chân phải và hạ gối phải gần sàn, bàn chân trái bám sàn",
      "Đẩy chân trái để trở về đứng hai chân"
    ],
    "mistakes_vi": "Hai chân nằm trên một đường hẹp",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/reverse_lunge/v1/m/plate.webp",
      "poster": "./media/reverse_lunge/v1/m/poster.webp",
      "video": "./media/reverse_lunge/v1/m/loop.mp4",
      "video_left": "./media/reverse_lunge/v1/m/loop-left.mp4",
      "video_right": "./media/reverse_lunge/v1/m/loop-right.mp4",
      "poster_left": "./media/reverse_lunge/v1/m/poster-left.webp",
      "poster_right": "./media/reverse_lunge/v1/m/poster-right.webp"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "split_squat"
    ]
  },
  {
    "id": "split_squat",
    "name_vi": "Squat tách chân",
    "name_en": "Static split squat",
    "primary_muscles": [
      "quads"
    ],
    "secondary_muscles": [
      "glutes"
    ],
    "equipment_all": [],
    "movement_pattern": "lunge",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": true,
    "phase_vi": [
      "Đặt chân trái trước, chân phải sau, gót sau nâng",
      "Gập cả hai gối, hạ thân giữa hai chân",
      "Ấn chân trước và đứng lên, giữ nguyên vị trí chân"
    ],
    "mistakes_vi": "Đổ gối trước vào trong",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/split_squat/v1/m/plate.webp",
      "poster": "./media/split_squat/v1/m/poster.webp",
      "video": "./media/split_squat/v1/m/loop.mp4",
      "video_left": "./media/split_squat/v1/m/loop-left.mp4",
      "video_right": "./media/split_squat/v1/m/loop-right.mp4",
      "poster_left": "./media/split_squat/v1/m/poster-left.webp",
      "poster_right": "./media/split_squat/v1/m/poster-right.webp"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "reverse_lunge"
    ]
  },
  {
    "id": "hinge",
    "name_vi": "Gập hông không tạ",
    "name_en": "Bodyweight hip hinge",
    "primary_muscles": [
      "hamstrings"
    ],
    "secondary_muscles": [
      "glutes",
      "core"
    ],
    "equipment_all": [],
    "movement_pattern": "hinge",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Đứng gối hơi mềm, tay đặt nếp hông",
      "Đẩy hông ra sau, nghiêng thân từ khớp hông, lưng giữ đường cong tự nhiên",
      "Ấn chân xuống và đưa hông về vị trí đứng"
    ],
    "mistakes_vi": "Biến thành squat, gù lưng",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/hinge/v1/m/plate.webp",
      "poster": "./media/hinge/v1/m/poster.webp",
      "video": "./media/hinge/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "db_rdl"
    ]
  },
  {
    "id": "db_rdl",
    "name_vi": "Romanian deadlift tạ đơn",
    "name_en": "Dumbbell Romanian deadlift",
    "primary_muscles": [
      "hamstrings"
    ],
    "secondary_muscles": [
      "glutes",
      "core"
    ],
    "equipment_all": [
      "db"
    ],
    "movement_pattern": "hinge",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng giữ hai tạ sát đùi, gối hơi gập",
      "Đẩy hông ra sau và trượt tạ sát chân, dừng khi đùi sau căng vừa",
      "Duỗi hông đứng lên, tạ theo cùng đường"
    ],
    "mistakes_vi": "Cố chạm sàn, ngửa lưng cuối lần",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/db_rdl/v1/m/plate.webp",
      "poster": "./media/db_rdl/v1/m/poster.webp",
      "video": "./media/db_rdl/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "hinge"
    ]
  },
  {
    "id": "bridge",
    "name_vi": "Nâng hông trên sàn",
    "name_en": "Glute bridge",
    "primary_muscles": [
      "glutes"
    ],
    "secondary_muscles": [
      "hamstrings",
      "core"
    ],
    "equipment_all": [],
    "movement_pattern": "bridge",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Nằm ngửa, gối gập, hai chân đặt phẳng, tay dọc thân",
      "Ấn chân và nâng chậu đến khi vai, hông, gối gần thẳng hàng",
      "Hạ chậu có kiểm soát xuống thảm"
    ],
    "mistakes_vi": "Ưỡn lưng thay vì duỗi hông",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/bridge/v1/m/plate.webp",
      "poster": "./media/bridge/v1/m/poster.webp",
      "video": "./media/bridge/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "hip_thrust"
    ]
  },
  {
    "id": "hip_thrust",
    "name_vi": "Đẩy hông tựa ghế",
    "name_en": "Bodyweight hip thrust",
    "primary_muscles": [
      "glutes"
    ],
    "secondary_muscles": [
      "hamstrings"
    ],
    "equipment_all": [
      "bench"
    ],
    "movement_pattern": "bridge",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Tựa phần dưới bả vai vào ghế cố định, gối gập, hông hạ thấp",
      "Đạp chân, nâng hông đến khi thân gần ngang, giữ cằm nhẹ",
      "Hạ hông quanh điểm tựa ở lưng trên"
    ],
    "mistakes_vi": "Ghế trượt, ưỡn thắt lưng",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/hip_thrust/v1/m/plate.webp",
      "poster": "./media/hip_thrust/v1/m/poster.webp",
      "video": "./media/hip_thrust/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "bridge"
    ]
  },
  {
    "id": "kickback",
    "name_vi": "Duỗi hông đứng",
    "name_en": "Standing hip extension",
    "primary_muscles": [
      "glutes"
    ],
    "secondary_muscles": [
      "hamstrings"
    ],
    "equipment_all": [
      "wall"
    ],
    "movement_pattern": "extension",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "reps",
    "per_side": true,
    "phase_vi": [
      "Đứng tay tựa tường, trọng tâm trên chân trái",
      "Đưa chân phải ra sau một đoạn nhỏ, chậu vẫn hướng trước",
      "Thu chân về cạnh chân trụ"
    ],
    "mistakes_vi": "Nghiêng thân, xoay chậu",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/kickback/v1/m/plate.webp",
      "poster": "./media/kickback/v1/m/poster.webp",
      "video": "./media/kickback/v1/m/loop.mp4",
      "video_left": "./media/kickback/v1/m/loop-left.mp4",
      "video_right": "./media/kickback/v1/m/loop-right.mp4",
      "poster_left": "./media/kickback/v1/m/poster-left.webp",
      "poster_right": "./media/kickback/v1/m/poster-right.webp"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "abduction",
    "name_vi": "Nâng chân nằm nghiêng",
    "name_en": "Side lying hip abduction",
    "primary_muscles": [
      "glute_med"
    ],
    "secondary_muscles": [
      "core"
    ],
    "equipment_all": [],
    "movement_pattern": "abduction",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "reps",
    "per_side": true,
    "phase_vi": [
      "Nằm nghiêng trái, chân dưới gập, chân trên duỗi thẳng",
      "Nâng chân trên vừa phải, mũi chân hướng trước",
      "Hạ chậm đến gần chân dưới"
    ],
    "mistakes_vi": "Lăn hông ngửa ra sau",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/abduction/v1/m/plate.webp",
      "poster": "./media/abduction/v1/m/poster.webp",
      "video": "./media/abduction/v1/m/loop.mp4",
      "video_left": "./media/abduction/v1/m/loop-left.mp4",
      "video_right": "./media/abduction/v1/m/loop-right.mp4",
      "poster_left": "./media/abduction/v1/m/poster-left.webp",
      "poster_right": "./media/abduction/v1/m/poster-right.webp"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "leg_curl",
    "name_vi": "Cuốn chân máy ngồi",
    "name_en": "Seated leg curl",
    "primary_muscles": [
      "hamstrings"
    ],
    "secondary_muscles": [],
    "equipment_all": [
      "leg_curl"
    ],
    "movement_pattern": "knee_flex",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Ngồi tựa lưng, trục máy ngang gối, đệm sau cẳng chân",
      "Gập gối kéo đệm xuống dưới ghế",
      "Duỗi gối chậm về vị trí đầu"
    ],
    "mistakes_vi": "Nhấc hông khỏi ghế",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/leg_curl/v1/m/plate.webp",
      "poster": "./media/leg_curl/v1/m/poster.webp",
      "video": "./media/leg_curl/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "leg_extension",
    "name_vi": "Duỗi gối máy",
    "name_en": "Leg extension",
    "primary_muscles": [
      "quads"
    ],
    "secondary_muscles": [],
    "equipment_all": [
      "leg_extension"
    ],
    "movement_pattern": "knee_ext",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Ngồi tựa lưng, gối ngang trục, đệm trên cổ chân",
      "Duỗi gối nâng đệm lên trong biên độ thoải mái",
      "Hạ đệm chậm, giữ hông trên ghế"
    ],
    "mistakes_vi": "Đá văng tạ",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/leg_extension/v1/m/plate.webp",
      "poster": "./media/leg_extension/v1/m/poster.webp",
      "video": "./media/leg_extension/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "calf",
    "name_vi": "Nhón gót",
    "name_en": "Standing calf raise",
    "primary_muscles": [
      "calves"
    ],
    "secondary_muscles": [],
    "equipment_all": [],
    "movement_pattern": "calf",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Đứng thẳng, chân song song trên sàn phẳng",
      "Nâng hai gót, giữ lực đều ở phần trước bàn chân",
      "Hạ hai gót nhẹ nhàng chạm sàn"
    ],
    "mistakes_vi": "Nảy người, lật cổ chân",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/calf/v1/m/plate.webp",
      "poster": "./media/calf/v1/m/poster.webp",
      "video": "./media/calf/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "wall_push",
    "name_vi": "Chống đẩy tường",
    "name_en": "Wall push up",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "triceps",
      "front_delts"
    ],
    "equipment_all": [
      "wall"
    ],
    "movement_pattern": "push",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Tay chống tường ngang ngực, chân lùi, thân thành một đường",
      "Gập khuỷu đưa ngực về tường, khuỷu chếch về sau",
      "Đẩy tường để đưa toàn thân về vị trí đầu"
    ],
    "mistakes_vi": "Rướn cằm, võng hông",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/wall_push/v1/m/plate.webp",
      "poster": "./media/wall_push/v1/m/poster.webp",
      "video": "./media/wall_push/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "incline_push",
      "pushup",
      "floor_press",
      "chest_press"
    ]
  },
  {
    "id": "incline_push",
    "name_vi": "Chống đẩy tựa ghế",
    "name_en": "Incline push up",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "triceps",
      "front_delts"
    ],
    "equipment_all": [
      "bench"
    ],
    "movement_pattern": "push",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Tay chống ghế cố định, thân thẳng từ đầu tới gót",
      "Hạ ngực gần mép ghế, khuỷu chếch về sau",
      "Đẩy ghế và nâng thân thành một khối"
    ],
    "mistakes_vi": "Dùng ghế dễ trượt",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/incline_push/v1/m/plate.webp",
      "poster": "./media/incline_push/v1/m/poster.webp",
      "video": "./media/incline_push/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "wall_push",
      "pushup",
      "floor_press",
      "chest_press"
    ]
  },
  {
    "id": "pushup",
    "name_vi": "Chống đẩy",
    "name_en": "Push up",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "triceps",
      "front_delts",
      "core"
    ],
    "equipment_all": [],
    "movement_pattern": "push",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Chống tay rộng hơn vai nhẹ, chân duỗi, siết thân",
      "Gập khuỷu chếch về sau để hạ ngực gần sàn",
      "Đẩy sàn đến khi tay duỗi, hông đi cùng vai"
    ],
    "mistakes_vi": "Xòe khuỷu ngang vai, võng lưng",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/pushup/v1/m/plate.webp",
      "poster": "./media/pushup/v1/m/poster.webp",
      "video": "./media/pushup/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "wall_push",
      "incline_push",
      "floor_press",
      "chest_press"
    ]
  },
  {
    "id": "floor_press",
    "name_vi": "Đẩy tạ nằm sàn",
    "name_en": "Dumbbell floor press",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "triceps",
      "front_delts"
    ],
    "equipment_all": [
      "db"
    ],
    "movement_pattern": "push",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Nằm ngửa gối gập, mỗi tay giữ một tạ trên ngực",
      "Hạ tạ, cẳng tay gần thẳng đứng, tay trên chạm nhẹ sàn",
      "Đẩy tạ lên trên ngực theo cùng đường"
    ],
    "mistakes_vi": "Dội khuỷu xuống sàn",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/floor_press/v1/m/plate.webp",
      "poster": "./media/floor_press/v1/m/poster.webp",
      "video": "./media/floor_press/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "wall_push",
      "incline_push",
      "pushup",
      "chest_press"
    ]
  },
  {
    "id": "incline_press",
    "name_vi": "Đẩy ngực trên ghế dốc",
    "name_en": "Low incline dumbbell press",
    "primary_muscles": [
      "upper_chest"
    ],
    "secondary_muscles": [
      "chest",
      "triceps",
      "front_delts"
    ],
    "equipment_all": [
      "db",
      "incline_bench"
    ],
    "movement_pattern": "push",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Tựa ghế dốc thấp, chân bám sàn, hai tạ trên ngực trên",
      "Hạ tạ về hai bên ngực trên, cổ tay trên khuỷu",
      "Đẩy hai tạ lên, giữ bả vai ổn định trên ghế"
    ],
    "mistakes_vi": "Ưỡn lưng quá mức, va hai tạ",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/incline_press/v1/m/plate.webp",
      "poster": "./media/incline_press/v1/m/poster.webp",
      "video": "./media/incline_press/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "chest_press",
    "name_vi": "Đẩy ngực máy",
    "name_en": "Machine chest press",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "triceps",
      "front_delts"
    ],
    "equipment_all": [
      "chest_machine"
    ],
    "movement_pattern": "push",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Ngồi tựa lưng, tay cầm ngang ngực, khuỷu gập",
      "Đẩy tay cầm ra trước, cổ tay thẳng",
      "Thu tay theo quỹ đạo máy trong tầm thoải mái"
    ],
    "mistakes_vi": "Rướn vai khỏi đệm",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/chest_press/v1/m/plate.webp",
      "poster": "./media/chest_press/v1/m/poster.webp",
      "video": "./media/chest_press/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "wall_push",
      "incline_push",
      "pushup",
      "floor_press"
    ]
  },
  {
    "id": "db_press",
    "name_vi": "Đẩy vai tạ đơn ngồi",
    "name_en": "Seated dumbbell shoulder press",
    "primary_muscles": [
      "front_delts"
    ],
    "secondary_muscles": [
      "side_delts",
      "triceps"
    ],
    "equipment_all": [
      "db",
      "bench"
    ],
    "movement_pattern": "overhead",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Ngồi vững, tạ ngang vai, khuỷu chếch trước",
      "Đẩy tạ lên cao trong tầm thoải mái, giữ sườn ổn định",
      "Hạ hai tạ về ngang vai"
    ],
    "mistakes_vi": "Ngửa lưng để đẩy tạ",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/db_press/v1/m/plate.webp",
      "poster": "./media/db_press/v1/m/poster.webp",
      "video": "./media/db_press/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "lateral",
    "name_vi": "Nâng vai ngang tạ đơn",
    "name_en": "Dumbbell lateral raise",
    "primary_muscles": [
      "side_delts"
    ],
    "secondary_muscles": [
      "upper_traps"
    ],
    "equipment_all": [
      "db"
    ],
    "movement_pattern": "raise",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng thẳng, mỗi tay giữ một tạ sát đùi, khuỷu hơi mềm",
      "Nâng cánh tay chếch trước thân đến gần ngang vai, ngón cái trung tính",
      "Hạ theo cung cũ, giữ thân yên"
    ],
    "mistakes_vi": "Vung hông, nhún vai để lấy đà",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/lateral/v1/m/plate.webp",
      "poster": "./media/lateral/v1/m/poster.webp",
      "video": "./media/lateral/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "cable_lateral",
      "band_lateral"
    ]
  },
  {
    "id": "cable_lateral",
    "name_vi": "Nâng vai ngang cáp",
    "name_en": "Single arm low cable lateral raise",
    "primary_muscles": [
      "side_delts"
    ],
    "secondary_muscles": [
      "upper_traps"
    ],
    "equipment_all": [
      "cable"
    ],
    "movement_pattern": "raise",
    "difficulty": "intermediate",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": true,
    "phase_vi": [
      "Đứng bên phải ròng rọc thấp, tay phải giữ tay cầm trước đùi, dây chạy trước thân",
      "Nâng tay phải sang phải hơi chếch trước đến gần ngang vai",
      "Hạ tay theo cung cũ, dây luôn căng"
    ],
    "mistakes_vi": "Kéo lệch người, gập khuỷu quá nhiều",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/cable_lateral/v1/m/plate.webp",
      "poster": "./media/cable_lateral/v1/m/poster.webp",
      "video": "./media/cable_lateral/v1/m/loop.mp4",
      "video_left": "./media/cable_lateral/v1/m/loop-left.mp4",
      "video_right": "./media/cable_lateral/v1/m/loop-right.mp4",
      "poster_left": "./media/cable_lateral/v1/m/poster-left.webp",
      "poster_right": "./media/cable_lateral/v1/m/poster-right.webp"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "lateral",
      "band_lateral"
    ]
  },
  {
    "id": "band_lateral",
    "name_vi": "Nâng vai ngang dây đàn hồi",
    "name_en": "Band lateral raise",
    "primary_muscles": [
      "side_delts"
    ],
    "secondary_muscles": [
      "upper_traps"
    ],
    "equipment_all": [
      "band"
    ],
    "movement_pattern": "raise",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Đứng lên giữa dây dài nguyên vẹn, hai tay giữ hai đầu dây",
      "Nâng tay sang hai bên hơi chếch trước đến độ cao thoải mái",
      "Hạ chậm, giữ dây dưới hai chân"
    ],
    "mistakes_vi": "Buông tay khi dây còn căng",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/band_lateral/v1/m/plate.webp",
      "poster": "./media/band_lateral/v1/m/poster.webp",
      "video": "./media/band_lateral/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "lateral",
      "cable_lateral"
    ]
  },
  {
    "id": "rear_fly",
    "name_vi": "Dang tay vai sau tựa ghế",
    "name_en": "Chest supported reverse fly",
    "primary_muscles": [
      "rear_delts"
    ],
    "secondary_muscles": [
      "mid_back"
    ],
    "equipment_all": [
      "db",
      "incline_bench"
    ],
    "movement_pattern": "rear",
    "difficulty": "intermediate",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Nằm sấp ngực tựa ghế dốc, chân vững, hai tay cầm tạ thả xuống",
      "Dang hai cánh tay ra ngoài, khuỷu hơi mềm, dừng gần mặt phẳng thân",
      "Khép tay chậm về dưới vai"
    ],
    "mistakes_vi": "Nhấc ngực, biến thành kéo khuỷu",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "rear45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/rear_fly/v1/m/plate.webp",
      "poster": "./media/rear_fly/v1/m/poster.webp",
      "video": "./media/rear_fly/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "reverse_machine"
    ]
  },
  {
    "id": "reverse_machine",
    "name_vi": "Mở vai sau máy",
    "name_en": "Reverse pec deck",
    "primary_muscles": [
      "rear_delts"
    ],
    "secondary_muscles": [
      "mid_back"
    ],
    "equipment_all": [
      "pec_deck"
    ],
    "movement_pattern": "rear",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Ngồi hướng mặt vào máy, ngực trên đệm, hai tay vươn trước ngang vai",
      "Mở tay ra hai bên đến ngang thân, khuỷu giữ hơi mềm",
      "Khép tay theo đường máy"
    ],
    "mistakes_vi": "Giật người rời đệm",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "rear45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/reverse_machine/v1/m/plate.webp",
      "poster": "./media/reverse_machine/v1/m/poster.webp",
      "video": "./media/reverse_machine/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "rear_fly"
    ]
  },
  {
    "id": "prone_w",
    "name_vi": "Nâng tay chữ W nằm sấp",
    "name_en": "Prone W raise",
    "primary_muscles": [
      "mid_back"
    ],
    "secondary_muscles": [
      "rear_delts"
    ],
    "equipment_all": [],
    "movement_pattern": "scapular",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Nằm sấp, cổ thẳng, hai tay tạo chữ W, ngón cái hướng lên",
      "Nâng nhẹ tay và khuỷu khỏi sàn, kéo bả vai nhẹ về sau",
      "Hạ tay, giữ ngực và chậu ổn định"
    ],
    "mistakes_vi": "Ngửa cổ và ưỡn lưng",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "rear45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/prone_w/v1/m/plate.webp",
      "poster": "./media/prone_w/v1/m/poster.webp",
      "video": "./media/prone_w/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "db_row",
    "name_vi": "Kéo tạ đơn một tay",
    "name_en": "Supported one arm dumbbell row",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "mid_back",
      "biceps"
    ],
    "equipment_all": [
      "db",
      "bench"
    ],
    "movement_pattern": "row",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": true,
    "phase_vi": [
      "Tay trái tựa ghế chắc, chân bám sàn, gập hông, tay phải cầm tạ thả thẳng",
      "Kéo khuỷu phải về hông, giữ vai và chậu cân bằng",
      "Hạ tạ dưới vai có kiểm soát"
    ],
    "mistakes_vi": "Vặn thân để nâng tạ",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "rear45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/db_row/v1/m/plate.webp",
      "poster": "./media/db_row/v1/m/poster.webp",
      "video": "./media/db_row/v1/m/loop.mp4",
      "video_left": "./media/db_row/v1/m/loop-left.mp4",
      "video_right": "./media/db_row/v1/m/loop-right.mp4",
      "poster_left": "./media/db_row/v1/m/poster-left.webp",
      "poster_right": "./media/db_row/v1/m/poster-right.webp"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "cable_row",
    "name_vi": "Kéo cáp ngồi",
    "name_en": "Seated cable row",
    "primary_muscles": [
      "mid_back"
    ],
    "secondary_muscles": [
      "lats",
      "biceps"
    ],
    "equipment_all": [
      "row_station"
    ],
    "movement_pattern": "row",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Ngồi chân tựa bàn đạp, hai tay duỗi giữ tay cầm, thân cao",
      "Kéo tay cầm về bụng trên, khuỷu đi sát hai bên",
      "Duỗi tay về trước, thân vẫn ổn định"
    ],
    "mistakes_vi": "Ngả người để giật cáp",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/cable_row/v1/m/plate.webp",
      "poster": "./media/cable_row/v1/m/poster.webp",
      "video": "./media/cable_row/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "band_row"
    ]
  },
  {
    "id": "band_row",
    "name_vi": "Kéo dây ngang",
    "name_en": "Standing band row",
    "primary_muscles": [
      "mid_back"
    ],
    "secondary_muscles": [
      "lats",
      "biceps"
    ],
    "equipment_all": [
      "band",
      "anchor"
    ],
    "movement_pattern": "row",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Dây gắn điểm neo chắc ngang ngực, hai tay giữ dây, chân đứng vững",
      "Kéo khuỷu ra sau, đưa tay về hai bên sườn",
      "Duỗi tay chậm về trước, dây còn căng"
    ],
    "mistakes_vi": "Dùng điểm neo lỏng",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/band_row/v1/m/plate.webp",
      "poster": "./media/band_row/v1/m/poster.webp",
      "video": "./media/band_row/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "cable_row"
    ]
  },
  {
    "id": "pulldown",
    "name_vi": "Kéo xô trước ngực",
    "name_en": "Lat pulldown",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "biceps",
      "mid_back"
    ],
    "equipment_all": [
      "pulldown"
    ],
    "movement_pattern": "vertical",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Ngồi đùi dưới đệm, giữ thanh phía trên đầu, thân hơi nghiêng sau",
      "Kéo khuỷu xuống hai bên, thanh về phía ngực trên",
      "Đưa thanh lên cao có kiểm soát"
    ],
    "mistakes_vi": "Kéo sau gáy, ngả người quá xa",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/pulldown/v1/m/plate.webp",
      "poster": "./media/pulldown/v1/m/poster.webp",
      "video": "./media/pulldown/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "band_pull"
    ]
  },
  {
    "id": "band_pull",
    "name_vi": "Kéo xô dây quỳ",
    "name_en": "Kneeling band pulldown",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "biceps"
    ],
    "equipment_all": [
      "band",
      "high_anchor"
    ],
    "movement_pattern": "vertical",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Quỳ đối diện điểm neo cao chắc chắn, hai tay giữ dây trên đầu",
      "Kéo hai khuỷu xuống cạnh sườn, giữ thân ổn định",
      "Duỗi tay lên theo lực dây có kiểm soát"
    ],
    "mistakes_vi": "Giật dây, dùng neo không chắc",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/band_pull/v1/m/plate.webp",
      "poster": "./media/band_pull/v1/m/poster.webp",
      "video": "./media/band_pull/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "pulldown"
    ]
  },
  {
    "id": "curl",
    "name_vi": "Cuốn tay trước tạ đơn",
    "name_en": "Dumbbell biceps curl",
    "primary_muscles": [
      "biceps"
    ],
    "secondary_muscles": [
      "forearms"
    ],
    "equipment_all": [
      "db"
    ],
    "movement_pattern": "curl",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng thẳng, hai tay giữ tạ cạnh thân, lòng bàn tay hướng trước",
      "Gập khuỷu đưa tạ lên gần vai, cánh tay trên giữ yên",
      "Duỗi khuỷu chậm về cạnh thân"
    ],
    "mistakes_vi": "Đung đưa người",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/curl/v1/m/plate.webp",
      "poster": "./media/curl/v1/m/poster.webp",
      "video": "./media/curl/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "hammer"
    ]
  },
  {
    "id": "hammer",
    "name_vi": "Cuốn tạ tay trung tính",
    "name_en": "Hammer curl",
    "primary_muscles": [
      "biceps"
    ],
    "secondary_muscles": [
      "forearms"
    ],
    "equipment_all": [
      "db"
    ],
    "movement_pattern": "curl",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng cầm hai tạ, lòng bàn tay hướng vào nhau",
      "Gập hai khuỷu, giữ ngón cái hướng lên",
      "Hạ chậm về điểm đầu"
    ],
    "mistakes_vi": "Bẻ cổ tay, vung vai",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/hammer/v1/m/plate.webp",
      "poster": "./media/hammer/v1/m/poster.webp",
      "video": "./media/hammer/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "curl"
    ]
  },
  {
    "id": "pushdown",
    "name_vi": "Duỗi tay sau cáp",
    "name_en": "Rope triceps pushdown",
    "primary_muscles": [
      "triceps"
    ],
    "secondary_muscles": [],
    "equipment_all": [
      "cable",
      "rope"
    ],
    "movement_pattern": "triceps",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng trước cáp cao, giữ dây thừng, khuỷu gập sát thân",
      "Duỗi hai khuỷu đưa hai đầu dây xuống cạnh đùi",
      "Gập khuỷu có kiểm soát, tay trên đứng yên"
    ],
    "mistakes_vi": "Dùng thân đè dây",
    "breathing_vi": "Thở ra khi dùng sức, hít vào khi trở về. Không nín thở.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/pushdown/v1/m/plate.webp",
      "poster": "./media/pushdown/v1/m/poster.webp",
      "video": "./media/pushdown/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "plank",
    "name_vi": "Plank cẳng tay",
    "name_en": "Forearm plank",
    "primary_muscles": [
      "core"
    ],
    "secondary_muscles": [
      "glutes"
    ],
    "equipment_all": [],
    "movement_pattern": "brace",
    "difficulty": "beginner",
    "exercise_type": "core",
    "logging_type": "seconds",
    "per_side": false,
    "phase_vi": [
      "Tựa cẳng tay, khuỷu dưới vai, gối chạm sàn, mũi chân chống",
      "Nâng gối, giữ đầu vai hông gót thành đường thẳng, thở đều",
      "Hạ hai gối nhẹ nhàng trước khi thả lỏng"
    ],
    "mistakes_vi": "Võng lưng, nín thở",
    "breathing_vi": "Thở đều suốt động tác.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1,
      5,
      6
    ],
    "media": {
      "plate": "./media/plank/v1/m/plate.webp",
      "poster": "./media/plank/v1/m/poster.webp",
      "video": "./media/plank/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "dead_bug",
      "bird_dog"
    ]
  },
  {
    "id": "dead_bug",
    "name_vi": "Duỗi tay chân đối bên",
    "name_en": "Dead bug",
    "primary_muscles": [
      "core"
    ],
    "secondary_muscles": [],
    "equipment_all": [],
    "movement_pattern": "brace",
    "difficulty": "beginner",
    "exercise_type": "core",
    "logging_type": "reps",
    "per_side": true,
    "phase_vi": [
      "Nằm ngửa, tay hướng lên, hông và gối gập vuông góc",
      "Vươn tay trái qua đầu và duỗi chân phải thấp dần trong tầm kiểm soát",
      "Thu về vị trí đầu, giữ chậu yên"
    ],
    "mistakes_vi": "Lưng dưới nhấc mạnh khỏi thảm",
    "breathing_vi": "Thở đều suốt động tác.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/dead_bug/v1/m/plate.webp",
      "poster": "./media/dead_bug/v1/m/poster.webp",
      "video": "./media/dead_bug/v1/m/loop.mp4",
      "video_left": "./media/dead_bug/v1/m/loop-left.mp4",
      "video_right": "./media/dead_bug/v1/m/loop-right.mp4",
      "poster_left": "./media/dead_bug/v1/m/poster-left.webp",
      "poster_right": "./media/dead_bug/v1/m/poster-right.webp"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "plank",
      "bird_dog"
    ]
  },
  {
    "id": "bird_dog",
    "name_vi": "Duỗi đối bên bốn điểm",
    "name_en": "Bird dog",
    "primary_muscles": [
      "core"
    ],
    "secondary_muscles": [
      "glutes"
    ],
    "equipment_all": [],
    "movement_pattern": "brace",
    "difficulty": "beginner",
    "exercise_type": "core",
    "logging_type": "reps",
    "per_side": true,
    "phase_vi": [
      "Chống tay dưới vai và gối dưới hông",
      "Vươn tay trái trước và chân phải sau đến ngang thân",
      "Thu tay và chân về sàn cùng lúc"
    ],
    "mistakes_vi": "Xoay chậu, đá chân quá cao",
    "breathing_vi": "Thở đều suốt động tác.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/bird_dog/v1/m/plate.webp",
      "poster": "./media/bird_dog/v1/m/poster.webp",
      "video": "./media/bird_dog/v1/m/loop.mp4",
      "video_left": "./media/bird_dog/v1/m/loop-left.mp4",
      "video_right": "./media/bird_dog/v1/m/loop-right.mp4",
      "poster_left": "./media/bird_dog/v1/m/poster-left.webp",
      "poster_right": "./media/bird_dog/v1/m/poster-right.webp"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "plank",
      "dead_bug"
    ]
  },
  {
    "id": "walk",
    "name_vi": "Đi bộ tại chỗ",
    "name_en": "March in place",
    "primary_muscles": [
      "cardio"
    ],
    "secondary_muscles": [
      "calves",
      "quads"
    ],
    "equipment_all": [],
    "movement_pattern": "cardio",
    "difficulty": "beginner",
    "exercise_type": "cardio",
    "logging_type": "minutes",
    "per_side": false,
    "phase_vi": [
      "Đứng thẳng, hai chân dưới hông",
      "Nhấc gối phải vừa phải, tay trái đưa trước",
      "Đặt chân phải xuống rồi đổi chân, trở lại nhịp đầu"
    ],
    "mistakes_vi": "Dậm mạnh, nín thở",
    "breathing_vi": "Thở đều suốt động tác.",
    "camera": "front45",
    "keyframes_seconds": [
      0,
      0.5,
      0.5,
      1
    ],
    "media": {
      "plate": "./media/walk/v1/m/plate.webp",
      "poster": "./media/walk/v1/m/poster.webp",
      "video": "./media/walk/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "cycle"
    ]
  },
  {
    "id": "cycle",
    "name_vi": "Đạp xe tại chỗ",
    "name_en": "Stationary cycling",
    "primary_muscles": [
      "cardio"
    ],
    "secondary_muscles": [
      "quads",
      "glutes"
    ],
    "equipment_all": [
      "bike"
    ],
    "movement_pattern": "cardio",
    "difficulty": "beginner",
    "exercise_type": "cardio",
    "logging_type": "minutes",
    "per_side": false,
    "phase_vi": [
      "Ngồi xe cố định, chân phải ở điểm cao, tay tựa nhẹ ghi đông",
      "Đạp chân phải xuống, gối vẫn hơi gập ở điểm thấp",
      "Đạp tiếp nửa vòng để chân phải về điểm cao"
    ],
    "mistakes_vi": "Lắc chậu, duỗi cứng gối",
    "breathing_vi": "Thở đều suốt động tác.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      0.5,
      0.5,
      1
    ],
    "media": {
      "plate": "./media/cycle/v1/m/plate.webp",
      "poster": "./media/cycle/v1/m/poster.webp",
      "video": "./media/cycle/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": [
      "walk"
    ]
  },
  {
    "id": "cat_cow",
    "name_vi": "Cuộn và mở lưng nhẹ",
    "name_en": "Cat cow",
    "primary_muscles": [
      "mobility"
    ],
    "secondary_muscles": [
      "core"
    ],
    "equipment_all": [],
    "movement_pattern": "mobility",
    "difficulty": "beginner",
    "exercise_type": "mobility",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Chống bốn điểm, vai trên tay, hông trên gối, lưng trung tính",
      "Thở ra cuộn lưng nhẹ, đầu đi theo cột sống",
      "Hít vào mở ngực nhẹ rồi về trung tính"
    ],
    "mistakes_vi": "Ép cổ quá tầm",
    "breathing_vi": "Thở đều suốt động tác.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      3,
      3,
      6
    ],
    "media": {
      "plate": "./media/cat_cow/v1/m/plate.webp",
      "poster": "./media/cat_cow/v1/m/poster.webp",
      "video": "./media/cat_cow/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe editorial draft",
    "license_status": "media_not_generated",
    "alternatives": []
  },
  {
    "id": "pull_up",
    "name_vi": "Kéo xà đơn",
    "name_en": "Pull-up",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "mid_back",
      "biceps",
      "rear_delts"
    ],
    "equipment_all": [
      "pullup_bar"
    ],
    "movement_pattern": "vertical",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Nắm xà rộng hơn vai, lòng bàn tay hướng ra ngoài, treo người ổn định",
      "Kéo bả vai xuống và kéo ngực lên gần thanh xà",
      "Hạ người có kiểm soát về tư thế treo thẳng tay"
    ],
    "mistakes_vi": "Đu người lấy đà, rướn cổ qua xà",
    "breathing_vi": "Thở ra khi kéo lên, hít vào khi hạ xuống.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/pull_up/v1/m/plate.webp",
      "poster": "./media/pull_up/v1/m/poster.webp",
      "video": "./media/pull_up/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Calisthenics/V-Taper",
    "license_status": "rig_procedural",
    "alternatives": [
      "chin_up",
      "pulldown",
      "band_pull",
      "straight_arm_pulldown"
    ]
  },
  {
    "id": "chin_up",
    "name_vi": "Kéo xà nắm ngửa",
    "name_en": "Chin-up",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "biceps",
      "mid_back"
    ],
    "equipment_all": [
      "pullup_bar"
    ],
    "movement_pattern": "vertical",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Nắm xà rộng bằng vai, lòng bàn tay hướng về phía mặt",
      "Kéo khuỷu tay xuống sát thân đến khi cằm ngang hoặc qua xà",
      "Duỗi tay có kiểm soát về vị trí ban đầu"
    ],
    "mistakes_vi": "Đung đưa chân, chưa duỗi hết tay",
    "breathing_vi": "Thở ra khi kéo lên, hít vào khi hạ xuống.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/chin_up/v1/m/plate.webp",
      "poster": "./media/chin_up/v1/m/poster.webp",
      "video": "./media/chin_up/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Calisthenics",
    "license_status": "rig_procedural",
    "alternatives": [
      "pull_up",
      "pulldown",
      "band_pull"
    ]
  },
  {
    "id": "dip",
    "name_vi": "Chống đẩy xà kép",
    "name_en": "Parallel bar dip",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "triceps",
      "front_delts"
    ],
    "equipment_all": [
      "dip_bars"
    ],
    "movement_pattern": "push",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Chống thẳng tay trên xà kép, thân hơi nghiêng nhẹ về trước",
      "Gập khuỷu có kiểm soát đến khi vai ngang khuỷu",
      "Đẩy mạnh lên vị trí khóa khớp thoải mái"
    ],
    "mistakes_vi": "Nhún vai lên tai, hạ quá sâu gây đau vai trước",
    "breathing_vi": "Hít vào khi hạ xuống, thở ra khi đẩy lên.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/dip/v1/m/plate.webp",
      "poster": "./media/dip/v1/m/poster.webp",
      "video": "./media/dip/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Calisthenics",
    "license_status": "rig_procedural",
    "alternatives": [
      "pushup",
      "incline_push",
      "chest_press"
    ]
  },
  {
    "id": "pike_pushup",
    "name_vi": "Chống đẩy chữ V vai",
    "name_en": "Pike push-up",
    "primary_muscles": [
      "front_delts"
    ],
    "secondary_muscles": [
      "side_delts",
      "triceps",
      "upper_chest"
    ],
    "equipment_all": [],
    "movement_pattern": "overhead",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Đẩy hông lên cao tạo dáng chữ V ngược, tay rộng bằng vai",
      "Gập khuỷu đưa đỉnh đầu tiến về phía trước giữa hai tay",
      "Đẩy sàn đưa thân trở về tư thế chữ V ban đầu"
    ],
    "mistakes_vi": "Xòe khuỷu quá ngang, sập thắt lưng",
    "breathing_vi": "Hít vào khi hạ đầu xuống, thở ra khi đẩy lên.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/pike_pushup/v1/m/plate.webp",
      "poster": "./media/pike_pushup/v1/m/poster.webp",
      "video": "./media/pike_pushup/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Calisthenics",
    "license_status": "rig_procedural",
    "alternatives": [
      "db_press",
      "machine_shoulder_press"
    ]
  },
  {
    "id": "diamond_pushup",
    "name_vi": "Chống đẩy tay hẹp",
    "name_en": "Diamond push-up",
    "primary_muscles": [
      "triceps"
    ],
    "secondary_muscles": [
      "chest",
      "front_delts"
    ],
    "equipment_all": [],
    "movement_pattern": "triceps",
    "difficulty": "intermediate",
    "exercise_type": "accessory",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Chống tay hẹp dưới ngực, thân thẳng từ đầu đến gót",
      "Gập khuỷu sát thân hạ ngực xuống gần bàn tay",
      "Duỗi tay đẩy người lên, giữ thân ổn định"
    ],
    "mistakes_vi": "Võng lưng, khuỷu xòe rộng",
    "breathing_vi": "Hít vào khi hạ xuống, thở ra khi đẩy lên.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/diamond_pushup/v1/m/plate.webp",
      "poster": "./media/diamond_pushup/v1/m/poster.webp",
      "video": "./media/diamond_pushup/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Calisthenics",
    "license_status": "rig_procedural",
    "alternatives": [
      "pushdown"
    ]
  },
  {
    "id": "inverted_row",
    "name_vi": "Kéo thân ngang xà thấp",
    "name_en": "Inverted row",
    "primary_muscles": [
      "mid_back"
    ],
    "secondary_muscles": [
      "lats",
      "rear_delts",
      "biceps"
    ],
    "equipment_all": [
      "low_bar"
    ],
    "movement_pattern": "row",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Treo người dưới thanh xà thấp, gót tựa sàn, thân thẳng",
      "Kéo ngực lên chạm gần thanh xà, ép bả vai về sau",
      "Hạ người có kiểm soát về thẳng tay"
    ],
    "mistakes_vi": "Xệ hông, rướn cổ chạm xà",
    "breathing_vi": "Thở ra khi kéo ngực lên, hít vào khi hạ xuống.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/inverted_row/v1/m/plate.webp",
      "poster": "./media/inverted_row/v1/m/poster.webp",
      "video": "./media/inverted_row/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Calisthenics",
    "license_status": "rig_procedural",
    "alternatives": [
      "cable_row",
      "band_row"
    ]
  },
  {
    "id": "hanging_knee_raise",
    "name_vi": "Treo xà nâng gối",
    "name_en": "Hanging knee raise",
    "primary_muscles": [
      "core"
    ],
    "secondary_muscles": [
      "forearms"
    ],
    "equipment_all": [
      "pullup_bar"
    ],
    "movement_pattern": "brace",
    "difficulty": "intermediate",
    "exercise_type": "accessory",
    "logging_type": "reps",
    "per_side": false,
    "phase_vi": [
      "Treo thẳng trên xà, vai hạ thấp ổn định, chân duỗi nhẹ",
      "Cuộn xương chậu và nâng gối lên ngang hông trở lên",
      "Hạ chân chậm không đung đưa người"
    ],
    "mistakes_vi": "Đu người lấy đà, chỉ gập hông không cuộn bụng",
    "breathing_vi": "Thở ra khi nâng gối, hít vào khi hạ xuống.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/hanging_knee_raise/v1/m/plate.webp",
      "poster": "./media/hanging_knee_raise/v1/m/poster.webp",
      "video": "./media/hanging_knee_raise/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Calisthenics/V-Taper",
    "license_status": "rig_procedural",
    "alternatives": [
      "plank",
      "dead_bug"
    ]
  },
  {
    "id": "hack_squat",
    "name_vi": "Hack squat máy",
    "name_en": "Machine hack squat",
    "primary_muscles": [
      "quads"
    ],
    "secondary_muscles": [
      "glutes"
    ],
    "equipment_all": [
      "hack_squat"
    ],
    "movement_pattern": "squat",
    "difficulty": "intermediate",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Tựa lưng áp sát đệm, đặt bàn chân vững trên bàn đạp",
      "Mở chốt và hạ hông sâu có kiểm soát theo hướng mũi chân",
      "Đạp đều cả bàn chân đẩy giá lên"
    ],
    "mistakes_vi": "Nhấc gót, nhấc mông khỏi đệm lưng",
    "breathing_vi": "Hít vào khi hạ xuống, thở ra khi đạp lên.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/hack_squat/v1/m/plate.webp",
      "poster": "./media/hack_squat/v1/m/poster.webp",
      "video": "./media/hack_squat/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Gym/V-Taper",
    "license_status": "rig_procedural",
    "alternatives": [
      "leg_press",
      "goblet",
      "squat"
    ]
  },
  {
    "id": "machine_shoulder_press",
    "name_vi": "Đẩy vai máy",
    "name_en": "Machine shoulder press",
    "primary_muscles": [
      "front_delts"
    ],
    "secondary_muscles": [
      "side_delts",
      "triceps"
    ],
    "equipment_all": [
      "shoulder_machine"
    ],
    "movement_pattern": "overhead",
    "difficulty": "beginner",
    "exercise_type": "main",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Chỉnh ghế để tay cầm ngang vai, lưng áp sát tựa",
      "Đẩy tay cầm lên trên đến khi tay gần thẳng",
      "Hạ tay cầm có kiểm soát về ngang vai"
    ],
    "mistakes_vi": "Nhún vai lên tai, ưỡn thắt lưng rời đệm",
    "breathing_vi": "Thở ra khi đẩy lên, hít vào khi hạ xuống.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/machine_shoulder_press/v1/m/plate.webp",
      "poster": "./media/machine_shoulder_press/v1/m/poster.webp",
      "video": "./media/machine_shoulder_press/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Gym/V-Taper",
    "license_status": "rig_procedural",
    "alternatives": [
      "db_press",
      "pike_pushup"
    ]
  },
  {
    "id": "straight_arm_pulldown",
    "name_vi": "Kéo xô tay thẳng cáp",
    "name_en": "Straight-arm cable pulldown",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "rear_delts",
      "core"
    ],
    "equipment_all": [
      "cable",
      "high_anchor"
    ],
    "movement_pattern": "vertical",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng hơi đổ người về trước, tay duỗi gần thẳng giữ thanh cáp cao",
      "Kéo vòng cung thanh cáp xuống sát đùi bằng lực cơ xô",
      "Đưa tay lên có kiểm soát, giữ khuỷu tay cố định"
    ],
    "mistakes_vi": "Gập duỗi khuỷu thành bài tay sau, lắc người",
    "breathing_vi": "Thở ra khi kéo xuống, hít vào khi đưa lên.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/straight_arm_pulldown/v1/m/plate.webp",
      "poster": "./media/straight_arm_pulldown/v1/m/poster.webp",
      "video": "./media/straight_arm_pulldown/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Gym/V-Taper",
    "license_status": "rig_procedural",
    "alternatives": [
      "pulldown",
      "band_pull",
      "pull_up"
    ]
  },
  {
    "id": "face_pull",
    "name_vi": "Kéo dây cáp về mặt",
    "name_en": "Cable face pull",
    "primary_muscles": [
      "rear_delts"
    ],
    "secondary_muscles": [
      "mid_back",
      "side_delts"
    ],
    "equipment_all": [
      "cable",
      "rope"
    ],
    "movement_pattern": "rear",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng vững giữ dây thừng ở ròng rọc ngang mặt, tay duỗi",
      "Kéo dây tách về hai bên trán và xoay ngoài vai",
      "Đưa tay về trước có kiểm soát, giữ thân ổn định"
    ],
    "mistakes_vi": "Dùng quá nặng và ngả người ra sau",
    "breathing_vi": "Thở ra khi kéo về mặt, hít vào khi trả về.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/face_pull/v1/m/plate.webp",
      "poster": "./media/face_pull/v1/m/poster.webp",
      "video": "./media/face_pull/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Gym/V-Taper",
    "license_status": "rig_procedural",
    "alternatives": [
      "reverse_machine",
      "rear_fly"
    ]
  },
  {
    "id": "cable_curl",
    "name_vi": "Cuốn tay trước cáp",
    "name_en": "Cable biceps curl",
    "primary_muscles": [
      "biceps"
    ],
    "secondary_muscles": [
      "forearms"
    ],
    "equipment_all": [
      "cable"
    ],
    "movement_pattern": "curl",
    "difficulty": "beginner",
    "exercise_type": "accessory",
    "logging_type": "kg_reps",
    "per_side": false,
    "phase_vi": [
      "Đứng thẳng giữ thanh cáp ở ròng rọc thấp, khuỷu sát hông",
      "Gập khuỷu tay cuốn thanh cáp lên trước vai",
      "Hạ tay chậm hết biên độ, giữ khuỷu cố định"
    ],
    "mistakes_vi": "Đẩy khuỷu tay ra trước hoặc vung lưng",
    "breathing_vi": "Thở ra khi cuốn lên, hít vào khi hạ xuống.",
    "camera": "side",
    "keyframes_seconds": [
      0,
      1.5,
      2,
      4
    ],
    "media": {
      "plate": "./media/cable_curl/v1/m/plate.webp",
      "poster": "./media/cable_curl/v1/m/poster.webp",
      "video": "./media/cable_curl/v1/m/loop.mp4"
    },
    "review_status": "draft",
    "source": "BetterMe V2 Gym",
    "license_status": "rig_procedural",
    "alternatives": [
      "curl",
      "hammer"
    ]
  }
];
  const RULES = {
  "version": "1.0-draft",
  "goals": {
    "hypertrophy": "Ưu tiên hiệp sức mạnh có thể phục hồi và tiến bộ reps",
    "fat_loss": "Giữ buổi kháng lực, thêm hoạt động phù hợp sở thích",
    "strength": "Ưu tiên bài chính quen thuộc, nghỉ dài hơn",
    "maintenance": "Giữ bài quen, ưu tiên lịch có thể duy trì",
    "recomposition": "So sánh tải, vòng eo và xu hướng cân nặng",
    "fitness": "Tăng dần thời gian vận động theo khả năng"
  },
  "focus": {
    "balanced": [],
    "v_taper": [
      "side_delts",
      "lats",
      "rear_delts"
    ],
    "shoulders": [
      "side_delts",
      "rear_delts"
    ],
    "lower": [
      "quads",
      "hamstrings",
      "glutes"
    ],
    "glutes": [
      "glutes",
      "glute_med"
    ],
    "custom_max": 3
  },
  "weekly": {
    "1": [
      "F1"
    ],
    "2": [
      "F1",
      "F2"
    ],
    "3": [
      "F1",
      "F2",
      "F3"
    ],
    "4": [
      "U1",
      "L1",
      "U2",
      "L2"
    ],
    "5": [
      "U1",
      "L1",
      "Push",
      "Pull",
      "L2"
    ],
    "6": [
      "Push",
      "Pull",
      "L1",
      "Push",
      "Pull",
      "L2"
    ]
  },
  "slots": {
    "F1": [
      "squat",
      "row",
      "push",
      "hinge",
      "raise",
      "brace"
    ],
    "F2": [
      "bridge",
      "push",
      "vertical",
      "lunge",
      "rear",
      "brace"
    ],
    "F3": [
      "squat",
      "vertical",
      "push",
      "hinge",
      "raise",
      "curl"
    ],
    "U1": [
      "push",
      "row",
      "vertical",
      "raise",
      "rear",
      "curl"
    ],
    "U2": [
      "vertical",
      "push",
      "row",
      "raise",
      "triceps",
      "rear"
    ],
    "L1": [
      "squat",
      "hinge",
      "lunge",
      "calf",
      "brace"
    ],
    "L2": [
      "bridge",
      "squat",
      "knee_flex",
      "abduction",
      "calf",
      "brace"
    ],
    "Push": [
      "push",
      "overhead",
      "raise",
      "triceps"
    ],
    "Pull": [
      "vertical",
      "row",
      "rear",
      "curl"
    ]
  },
  "draft_defaults": {
    "beginner_sets": 1,
    "intermediate_sets": 2,
    "main_reps": [
      8,
      12
    ],
    "accessory_reps": [
      10,
      15
    ],
    "main_rest_s": 120,
    "accessory_rest_s": 75,
    "side_switch_s": 15,
    "station_change_including_rest_s": 120,
    "working_rep_budget_s": 4,
    "hold_s": 20,
    "cardio_minutes": 5,
    "warm_and_cool_s": 420,
    "short_session_warm_and_cool_s": 180,
    "rir": [
      2,
      3
    ],
    "auto_increase": false
  },
  "gates": {
    "require_approved": true,
    "require_all_equipment": true,
    "abnormal_pain": "stop",
    "missing_pull": "flag_missing_pattern",
    "unknown_recovery": "do_not_increase",
    "no_candidate": "report_gap",
    "auto_change_confirmed_plan": false
  }
};
  const LEGACY_MAP = {"0":null,"1":null,"2":null,"3":null,"4":"squat","5":"calf","6":null,"7":"hinge","8":null,"9":"goblet","10":"plank","11":null};
  const META = {
  "MUSCLES_VI": {
    "quads": "Đùi trước",
    "hamstrings": "Đùi sau",
    "glutes": "Mông",
    "glute_med": "Mông bên",
    "chest": "Ngực",
    "upper_chest": "Ngực trên",
    "front_delts": "Vai trước",
    "side_delts": "Vai giữa",
    "rear_delts": "Vai sau",
    "lats": "Xô",
    "mid_back": "Lưng giữa",
    "biceps": "Tay trước",
    "triceps": "Tay sau",
    "core": "Bụng / Core",
    "calves": "Bắp chân",
    "forearms": "Cẳng tay",
    "upper_traps": "Cầu vai trên",
    "mobility": "Vận động khớp",
    "cardio": "Tim mạch"
  },
  "EQUIPMENT_VI": {
    "db": "Tạ đơn",
    "bench": "Ghế tập",
    "incline_bench": "Ghế dốc",
    "wall": "Tường",
    "chair": "Ghế chắc",
    "cable": "Máy cáp",
    "anchor": "Neo ngang",
    "high_anchor": "Neo cao",
    "band": "Dây đàn hồi",
    "rope": "Dây thừng cáp",
    "bike": "Xe đạp",
    "row_station": "Máy kéo ngang",
    "chest_machine": "Máy đẩy ngực",
    "shoulder_machine": "Máy đẩy vai",
    "leg_press": "Máy đạp chân",
    "hack_squat": "Máy Hack Squat",
    "leg_curl": "Máy cuốn chân",
    "leg_extension": "Máy duỗi gối",
    "pulldown": "Máy kéo xô",
    "pec_deck": "Máy ép ngực đảo chiều",
    "pullup_bar": "Xà đơn",
    "dip_bars": "Xà kép",
    "low_bar": "Xà thấp"
  },
  "GOALS_VI": {
    "hypertrophy": "Tăng cơ",
    "fat_loss": "Giảm mỡ",
    "recomposition": "Tái cấu trúc hình thể",
    "strength": "Tăng sức mạnh",
    "maintenance": "Duy trì vóc dáng",
    "fitness": "Cải thiện thể lực"
  },
  "GOAL_MAP_V1_TO_V2": {
    "Tăng cơ": "hypertrophy",
    "Giảm mỡ": "fat_loss",
    "Sức mạnh": "strength",
    "Tăng sức mạnh": "strength",
    "Duy trì": "maintenance",
    "Duy trì vóc dáng": "maintenance",
    "Tái cấu trúc": "recomposition",
    "Tái cấu trúc hình thể": "recomposition",
    "Thể lực": "fitness",
    "Cải thiện thể lực": "fitness"
  },
  "FOCUS_PRESETS": {
    "v_taper": {
      "label": "V-Taper",
      "desc": "Ưu tiên vai giữa, vai sau & xô để mở rộng khung vai-eo",
      "muscles": [
        "side_delts",
        "rear_delts",
        "lats"
      ]
    },
    "shoulders": {
      "label": "Vai rộng",
      "desc": "Tăng khối lượng vai giữa và vai sau cho dáng vai tròn",
      "muscles": [
        "side_delts",
        "rear_delts"
      ]
    },
    "lean_muscular": {
      "label": "Săn chắc cơ",
      "desc": "Ưu tiên ngực trên, vai giữa và thân trên gọn gàng",
      "muscles": [
        "upper_chest",
        "side_delts",
        "lats"
      ]
    },
    "athletic": {
      "label": "Thể thao",
      "desc": "Cân bằng sức mạnh toàn thân, đùi sau và core",
      "muscles": [
        "quads",
        "lats",
        "core"
      ]
    },
    "balanced": {
      "label": "Cân đối",
      "desc": "Phân bổ đồng đều toàn thân theo nền tảng ACSM 2026",
      "muscles": []
    },
    "lower": {
      "label": "Thân dưới",
      "desc": "Tập trung đùi trước, đùi sau và mông",
      "muscles": [
        "quads",
        "hamstrings",
        "glutes"
      ]
    },
    "glutes": {
      "label": "Tập trung mông",
      "desc": "Ưu tiên mông lớn và mông bên",
      "muscles": [
        "glutes",
        "glute_med"
      ]
    },
    "custom": {
      "label": "Tùy chọn (tối đa 3)",
      "desc": "Chạm trực tiếp vào tối đa 3 nhóm cơ trên cơ thể",
      "muscles": []
    }
  },
  "ENVIRONMENTS": {
    "gym": {
      "label": "Gym & Máy",
      "desc": "Ưu tiên máy tập, cáp, tạ đơn & tạ khối tại phòng gym",
      "default_equipment": [
        "db",
        "bench",
        "incline_bench",
        "cable",
        "rope",
        "pulldown",
        "row_station",
        "pec_deck",
        "chest_machine",
        "shoulder_machine",
        "leg_press",
        "hack_squat",
        "leg_curl",
        "leg_extension",
        "pullup_bar",
        "high_anchor",
        "bike"
      ]
    },
    "home": {
      "label": "Home Workout",
      "desc": "Tập tại nhà với không gian gọn (chọn dụng cụ bạn có)",
      "default_equipment": [
        "wall",
        "chair",
        "db",
        "bench"
      ]
    },
    "calisthenics": {
      "label": "Calisthenics",
      "desc": "Trọng lượng cơ thể, xà đơn, xà kép và kiểm soát thân người",
      "default_equipment": [
        "wall",
        "pullup_bar",
        "dip_bars",
        "low_bar"
      ]
    }
  },
  "SPLITS": {
    "auto": "Tự động theo số buổi",
    "full_body": "Full Body (Toàn thân)",
    "upper_lower": "Upper / Lower (Trên / Dưới)",
    "ppl": "Push / Pull / Legs (Đẩy / Kéo / Chân)",
    "vtaper_5d": "V-Taper 5 ngày (Upper · Lower · Pull · Push · Lower+Vai)"
  },
  "WEEKLY_VOLUME_TARGETS": {
    "side_delts": {
      "priority": "high2",
      "badge": "🔴 Rất cao",
      "range": [
        12,
        16
      ]
    },
    "rear_delts": {
      "priority": "high2",
      "badge": "🔴 Rất cao",
      "range": [
        8,
        12
      ]
    },
    "lats": {
      "priority": "high2",
      "badge": "🔴 Rất cao",
      "range": [
        10,
        14
      ]
    },
    "upper_chest": {
      "priority": "high1",
      "badge": "🟠 Cao",
      "range": [
        8,
        12
      ]
    },
    "mid_back": {
      "priority": "high1",
      "badge": "🟠 Cao",
      "range": [
        8,
        12
      ]
    },
    "biceps": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        6,
        10
      ]
    },
    "triceps": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        6,
        10
      ]
    },
    "front_delts": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        2,
        4
      ]
    },
    "quads": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        8,
        12
      ]
    },
    "hamstrings": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        6,
        10
      ]
    },
    "core": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        6,
        9
      ]
    },
    "chest": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        8,
        12
      ]
    },
    "glutes": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        6,
        12
      ]
    },
    "calves": {
      "priority": "med",
      "badge": "🟡 Trung bình",
      "range": [
        6,
        10
      ]
    }
  },
  "MESOCYCLE_8W": [
    {
      "week": 1,
      "phase": "Làm quen giáo án",
      "rir": "3–4"
    },
    {
      "week": 2,
      "phase": "Xác định mức tạ phù hợp",
      "rir": "3"
    },
    {
      "week": 3,
      "phase": "Tăng reps",
      "rir": "2–3"
    },
    {
      "week": 4,
      "phase": "Tăng tải nếu đủ điều kiện",
      "rir": "2"
    },
    {
      "week": 5,
      "phase": "Tiếp tục tích lũy",
      "rir": "2"
    },
    {
      "week": 6,
      "phase": "Ưu tiên nhóm cơ còn yếu",
      "rir": "1–2"
    },
    {
      "week": 7,
      "phase": "Đánh giá hiệu suất",
      "rir": "1–2"
    },
    {
      "week": 8,
      "phase": "Deload nếu cần",
      "rir": "4–5"
    }
  ],
  "VTAPER_5D_TEMPLATE": {
    "name": "Lịch tập 5 ngày — V-Taper & Shoulder Growth",
    "days": [
      {
        "slot": "U1",
        "title": "Upper A",
        "focus": "Vai giữa, ngực trên",
        "work": [
          {
            "id": "cable_lateral",
            "sets": 4,
            "reps": [
              12,
              20
            ],
            "rest": 60
          },
          {
            "id": "incline_press",
            "sets": 4,
            "reps": [
              8,
              12
            ],
            "rest": 120
          },
          {
            "id": "pulldown",
            "sets": 3,
            "reps": [
              8,
              12
            ],
            "rest": 120
          },
          {
            "id": "cable_row",
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "rest": 90
          },
          {
            "id": "reverse_machine",
            "sets": 3,
            "reps": [
              12,
              20
            ],
            "rest": 60
          },
          {
            "id": "curl",
            "sets": 3,
            "reps": [
              10,
              15
            ],
            "rest": 60
          }
        ]
      },
      {
        "slot": "L1",
        "title": "Lower A",
        "focus": "Đùi trước, bụng",
        "work": [
          {
            "id": "hack_squat",
            "sets": 4,
            "reps": [
              8,
              12
            ],
            "rest": 150
          },
          {
            "id": "leg_press",
            "sets": 3,
            "reps": [
              10,
              15
            ],
            "rest": 120
          },
          {
            "id": "leg_extension",
            "sets": 3,
            "reps": [
              12,
              15
            ],
            "rest": 75
          },
          {
            "id": "leg_curl",
            "sets": 3,
            "reps": [
              10,
              15
            ],
            "rest": 90
          },
          {
            "id": "calf",
            "sets": 4,
            "reps": [
              12,
              20
            ],
            "rest": 60
          },
          {
            "id": "plank",
            "sets": 3,
            "reps": [
              30,
              45
            ],
            "rest": 60
          }
        ]
      },
      {
        "slot": "Pull",
        "title": "Pull",
        "focus": "Xô, lưng, vai sau",
        "work": [
          {
            "id": "pull_up",
            "sets": 4,
            "reps": [
              6,
              10
            ],
            "rest": 150
          },
          {
            "id": "pulldown",
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "rest": 90
          },
          {
            "id": "cable_row",
            "sets": 3,
            "reps": [
              8,
              12
            ],
            "rest": 120
          },
          {
            "id": "db_row",
            "sets": 3,
            "reps": [
              10,
              15
            ],
            "rest": 90
          },
          {
            "id": "face_pull",
            "sets": 4,
            "reps": [
              12,
              20
            ],
            "rest": 60
          },
          {
            "id": "cable_curl",
            "sets": 3,
            "reps": [
              10,
              12
            ],
            "rest": 75
          },
          {
            "id": "hammer",
            "sets": 2,
            "reps": [
              12,
              15
            ],
            "rest": 60
          }
        ]
      },
      {
        "slot": "Push",
        "title": "Push",
        "focus": "Vai, ngực, tay sau",
        "work": [
          {
            "id": "machine_shoulder_press",
            "sets": 3,
            "reps": [
              8,
              12
            ],
            "rest": 120
          },
          {
            "id": "lateral",
            "sets": 4,
            "reps": [
              12,
              20
            ],
            "rest": 75
          },
          {
            "id": "incline_press",
            "sets": 4,
            "reps": [
              8,
              12
            ],
            "rest": 120
          },
          {
            "id": "chest_press",
            "sets": 3,
            "reps": [
              12,
              15
            ],
            "rest": 75
          },
          {
            "id": "pushdown",
            "sets": 3,
            "reps": [
              10,
              15
            ],
            "rest": 60
          }
        ]
      },
      {
        "slot": "L2",
        "title": "Lower B + Shoulder",
        "focus": "Đùi sau, vai giữa, vai sau",
        "work": [
          {
            "id": "db_rdl",
            "sets": 3,
            "reps": [
              8,
              10
            ],
            "rest": 150
          },
          {
            "id": "split_squat",
            "sets": 3,
            "reps": [
              8,
              12
            ],
            "rest": 120
          },
          {
            "id": "leg_curl",
            "sets": 3,
            "reps": [
              10,
              15
            ],
            "rest": 90
          },
          {
            "id": "cable_lateral",
            "sets": 4,
            "reps": [
              15,
              20
            ],
            "rest": 60
          },
          {
            "id": "reverse_machine",
            "sets": 3,
            "reps": [
              15,
              20
            ],
            "rest": 60
          },
          {
            "id": "calf",
            "sets": 3,
            "reps": [
              12,
              20
            ],
            "rest": 60
          },
          {
            "id": "hanging_knee_raise",
            "sets": 3,
            "reps": [
              10,
              15
            ],
            "rest": 60
          }
        ]
      }
    ],
    "shoulder_fatigue_note": "Nếu vai còn mỏi sau buổi Push, hệ thống ưu tiên chuyển phần vai giữa từ Lower B sang buổi Pull để tăng thời gian phục hồi."
  }
};
  const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
  const api = { EXERCISES, BY_ID, RULES, LEGACY_MAP, ...META };
  if (typeof module !== "undefined") module.exports = api;
  root.BM_LIB = api;
})(typeof window !== "undefined" ? window : globalThis);
